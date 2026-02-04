// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CrowdFunding is ReentrancyGuard, Ownable {
    
    enum CampaignType { KeepItAll, AllOrNothing, MilestoneBased }
    enum CampaignStatus { Pending, Active, Successful, Ended }

    struct Campaign {
        address owner;
        string title;
        uint256 target;
        uint256 deadline;
        uint256 amountCollected;
        uint256 amountWithdrawn;
        string image;
        CampaignType campaignType;
        CampaignStatus status;
    }

    address public adminAddress = 0x0c9812522533CebA4Cc0088B9Cdc74ab80a703CE;

    // Mapping: CampaignID => (DonorAddress => Amount)
    mapping(uint256 => mapping(address => uint256)) public donorBalances;
    
    mapping(uint256 => Campaign) public campaigns;
    uint256 public numberOfCampaigns = 0;

    // Events
    event CampaignCreated(uint256 indexed campaignId, address indexed owner, string title, string image, uint8 campaignType, uint256 deadline, uint256 target);
    event CampaignStatusChanged(uint256 indexed campaignId, uint8 status);
    event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount);
    event FundsWithdrawn(uint256 indexed campaignId, address indexed receiver, uint256 amount);
    event RefundClaimed(uint256 indexed campaignId, address indexed donor, uint256 amount);

    // Modifier
    modifier onlyCampaignOwner(uint256 _id) {
        require(campaigns[_id].owner == msg.sender, "Not campaign owner");
        _;
    }

    // Modifier admin
    modifier onlyAdmin(uint256 _id) {
        require(campaigns[_id].owner == adminAddress, "Only admin can do this");
        _;
    }

    function createCampaign(
        string memory _title,
        uint256 _target,
        uint256 _deadline,
        string memory _image,
        CampaignType _type
    ) public returns (uint256) {
        require(_deadline > block.timestamp, "Deadline must be in the future");

        Campaign storage campaign = campaigns[numberOfCampaigns];

        campaign.owner = msg.sender;
        campaign.title = _title;
        campaign.target = _target;
        campaign.deadline = _deadline;
        campaign.amountCollected = 0;
        campaign.amountWithdrawn = 0;
        campaign.image = _image;
        campaign.campaignType = _type;
        campaign.status = CampaignStatus.Pending; // Default status = Pending

        emit CampaignCreated(numberOfCampaigns, msg.sender, _title, _image, uint8(_type), _deadline, _target);
        
        numberOfCampaigns++;
        return numberOfCampaigns - 1;
    }

    // --- ADMIN FUNCTIONS ---
    function approveCampaign(uint256 _id) public {
        require(msg.sender == adminAddress, "Only admin can approve");
        require(campaigns[_id].owner != address(0), "Campaign does not exist");
        require(campaigns[_id].status == CampaignStatus.Pending, "Campaign not pending");
        campaigns[_id].status = CampaignStatus.Active;
        emit CampaignStatusChanged(_id, uint8(CampaignStatus.Active));
    }

    function cancelCampaign(uint256 _id) public onlyOwner {
        // Cancel condition for Active or Pending campaigns
        require(campaigns[_id].status == CampaignStatus.Active || campaigns[_id].status == CampaignStatus.Pending, "Cannot cancel");
        campaigns[_id].status = CampaignStatus.Ended;
        emit CampaignStatusChanged(_id, uint8(CampaignStatus.Ended));
    }

    // Milestone based
    function releaseMilestone(uint256 _id, uint256 _amount) public onlyOwner nonReentrant {
        Campaign storage campaign = campaigns[_id];
        require(campaign.campaignType == CampaignType.MilestoneBased, "Not Milestone campaign");
        require(campaign.status == CampaignStatus.Active || campaign.status == CampaignStatus.Successful, "Campaign not active");
        
        uint256 available = campaign.amountCollected - campaign.amountWithdrawn;
        require(available >= _amount, "Insufficient funds collected");

        campaign.amountWithdrawn += _amount;
        (bool sent,) = payable(campaign.owner).call{value: _amount}("");
        require(sent, "Failed to send Ether");
        
        emit FundsWithdrawn(_id, campaign.owner, _amount);
    }

    // --- DONOR FUNCTIONS ---

    function donateToCampaign(uint256 _id) public payable nonReentrant {
        uint256 amount = msg.value;
        Campaign storage campaign = campaigns[_id];

        require(campaign.owner != address(0), "Campaign does not exist");
        require(campaign.status == CampaignStatus.Active, "Campaign not active");
        require(block.timestamp < campaign.deadline, "Campaign expired");
        require(amount > 0, "Donation must be > 0");
        require(campaign.amountCollected + amount <= campaign.target || campaign.campaignType != CampaignType.AllOrNothing, "Exceeds target of campaign");   

        donorBalances[_id][msg.sender] += amount;
        campaign.amountCollected += amount;

        emit DonationReceived(_id, msg.sender, amount);

        // Stop accepting donations if AllOrNothing target is met
        if (campaign.campaignType == CampaignType.AllOrNothing) {
            if (campaign.amountCollected >= campaign.target) {
                campaign.status = CampaignStatus.Successful;
                emit CampaignStatusChanged(_id, uint8(CampaignStatus.Successful));
            }
        }
    }

    function refund(uint256 _id) public nonReentrant {
        Campaign storage campaign = campaigns[_id];
        uint256 donatedAmount = donorBalances[_id][msg.sender];
        require(donatedAmount > 0, "Nothing to refund");

        bool canRefund = false;

        // 1. Campaign Failed -> Refund
        if (campaign.status == CampaignStatus.Ended) {
            canRefund = true;
        } 
        // 2. Keep It All after deadline -> Refund
        else if (campaign.campaignType == CampaignType.KeepItAll) {
            if (block.timestamp > campaign.deadline) {
                canRefund = true;
            }
        }
        else if (campaign.campaignType == CampaignType.AllOrNothing) {
            if (block.timestamp > campaign.deadline && campaign.amountCollected < campaign.target) {
                canRefund = true;
            }
        }
        
        require(canRefund, "Refund not available");

        donorBalances[_id][msg.sender] = 0;
        campaign.amountCollected -= donatedAmount; 

        (bool sent,) = payable(msg.sender).call{value: donatedAmount}("");
        require(sent, "Failed to refund");

        emit RefundClaimed(_id, msg.sender, donatedAmount);
    }

    // --- OWNER FUNCTIONS (PAYOUT) ---

    function withdraw(uint256 _id) public onlyCampaignOwner(_id) nonReentrant {
        Campaign storage campaign = campaigns[_id];
        uint256 available = campaign.amountCollected - campaign.amountWithdrawn;
        require(available > 0, "No funds");

        if (campaign.campaignType == CampaignType.KeepItAll) {
            // Keep It All: Payout after deadline
            require(block.timestamp > campaign.deadline, "Wait for deadline");
            _processWithdraw(_id, available);
            
        } else if (campaign.campaignType == CampaignType.AllOrNothing) {
            // All Or Nothing: Need to reach target
            require(campaign.status == CampaignStatus.Successful, "Target not reached yet");
            _processWithdraw(_id, available);
            
        } else if (campaign.campaignType == CampaignType.MilestoneBased) {
            revert("Wait for Admin release");
        }
    }

    function _processWithdraw(uint256 _id, uint256 _amount) internal {
        (bool sent,) = payable(msg.sender).call{value: _amount}("");
        require(sent, "Failed to send");

        campaigns[_id].amountWithdrawn += _amount;
        emit FundsWithdrawn(_id, msg.sender, _amount);
        
        campaigns[_id].status = CampaignStatus.Ended;
        emit CampaignStatusChanged(_id, uint8(CampaignStatus.Ended));
    }
}