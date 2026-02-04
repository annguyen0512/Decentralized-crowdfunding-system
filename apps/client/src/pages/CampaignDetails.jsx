import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ethers } from "ethers";

import { useStateContext } from "../context";
import { CustomButton, CountBox, Loader, Certificate } from "../components";
import { calculateBarPercentage, daysLeft } from "../utils";
import { thirdweb } from "../assets";

const CampaignDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { donateAndMintCertificate, getDonations, contract, address } = useStateContext();

  const [isLoading, setIsLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [donators, setDonators] = useState([]);
  
  const [showCertificate, setShowCertificate] = useState(false);
  const [txHash, setTxHash] = useState(null);

  const remainingDays = daysLeft(state.deadline);

  // Hàm rút gọn địa chỉ ví (Ví dụ: 0x123...4567)
  const shortenAddress = (addr) => {
    if (!addr) return "";
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const fetchDonators = async () => {
    // Ưu tiên dùng pId (từ blockchain) hoặc _id (từ mongo)
    const campaignId = state.pId !== undefined ? state.pId : state.campaignId;
    const data = await getDonations(campaignId);
    setDonators(data);
  };

  useEffect(() => {
    if (contract) fetchDonators();
  }, [contract, address]);

  const handleDonate = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      return alert("Please enter a valid amount");
    }

    setIsLoading(true);
    try {
      const receipt = await donateAndMintCertificate(state.pId, amount);
      setTxHash(receipt?.transactionHash);
      
      // Load lại danh sách để thấy đóng góp mới của mình
      await fetchDonators();
      
      // Hiển thị chứng chỉ sau khi thành công
      setShowCertificate(true);
      setAmount(""); // Reset ô nhập
    } catch (error) {
      console.error("Donation error:", error);
      alert("Giao dịch thất bại hoặc bị từ chối.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {isLoading && <Loader />}

      <div className="w-full flex md:flex-row flex-col mt-10 gap-[30px]">
        {/* LỀ TRÁI: Ảnh & Progress Bar */}
        <div className="flex-1 flex-col">
          <img src={state.image} alt="campaign" className="w-full h-[410px] object-cover rounded-xl shadow-lg"/>
          
          <div className="relative w-full h-[10px] bg-[#3a3a43] mt-4 rounded-full overflow-hidden">
            <div 
              className="absolute h-full bg-[#4acd8d] transition-all duration-1000" 
              style={{ width: `${calculateBarPercentage(state.target, state.amountCollected)}%`, maxWidth: '100%'}}
            />
          </div>
        </div>

        {/* LỀ PHẢI: Các con số thống kê */}
        <div className="flex md:w-[150px] w-full flex-wrap justify-between gap-[30px]">
          <CountBox title="Days Left" value={remainingDays > 0 ? remainingDays : "Ended"} />
          <CountBox title={`Goal (ETH)`} value={state.target} />
          <CountBox title="Raised (ETH)" value={state.amountCollected} />
          <CountBox title="Total Backers" value={donators.length} />
        </div>
      </div>

      <div className="mt-[60px] flex lg:flex-row flex-col gap-8">
        {/* NỘI DUNG CHI TIẾT */}
        <div className="flex-[2] flex flex-col gap-[40px]">
          {/* Creator Info */}
          <section>
            <h4 className="font-epilogue font-semibold text-[18px] text-white uppercase tracking-wider">Creator</h4>
            <div className="mt-[20px] flex flex-row items-center flex-wrap gap-[14px] p-4 bg-[#1c1c24] rounded-xl border border-[#2c2f32]">
              <div className="w-[52px] h-[52px] flex items-center justify-center rounded-full bg-[#2c2f32]">
                <img src={thirdweb} alt="user" className="w-[60%] h-[60%] object-contain"/>
              </div>
              <div>
                <h4 className="font-epilogue font-semibold text-[14px] text-white break-all">{state.owner}</h4>
                <p className="mt-[4px] font-epilogue font-normal text-[12px] text-[#808191]">Campaign Organizer</p>
              </div>
            </div>
          </section>

          {/* Story Section */}
          <section>
            <h4 className="font-epilogue font-semibold text-[18px] text-white uppercase tracking-wider">Story</h4>
            <div className="mt-[20px] p-4 bg-[#1c1c24] rounded-xl border border-[#2c2f32]">
              <p className="font-epilogue font-normal text-[16px] text-[#808191] leading-[28px] text-justify">
                {state.description || "No description provided for this campaign."}
              </p>
            </div>
          </section>
        </div>

        {/* CỘT PHẢI: FORM ĐÓNG GÓP */}
        <div className="flex-1">
          <h4 className="font-epilogue font-semibold text-[18px] text-white uppercase tracking-wider">Fund</h4>   
          <div className="mt-[20px] flex flex-col p-6 bg-[#1c1c24] rounded-xl border border-[#8c6dfd]/30">
            <p className="font-epilogue font-medium text-[20px] text-center text-[#808191]">Support this cause</p>
            
            <div className="mt-[30px]">
              <div className="relative">
                <input 
                  type="number"
                  placeholder="0.1"
                  step="0.01"
                  className="w-full py-[15px] px-[20px] outline-none border-[1px] border-[#3a3a43] bg-[#13131a] font-epilogue text-white text-[18px] rounded-[10px] focus:border-[#4acd8d] transition-colors"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span className="absolute right-4 top-4 text-[#4b5264] font-bold">ETH</span>
              </div>

              <div className="my-[20px] p-4 bg-[#13131a] rounded-[10px] border-l-4 border-[#8c6dfd]">
                <h4 className="font-epilogue font-semibold text-[14px] text-white italic">Back it because you believe in it.</h4>
                <p className="mt-[10px] font-epilogue font-normal text-[12px] leading-[18px] text-[#808191]">
                  Your contribution will be directly used to support this campaign's goal.
                </p>
              </div>

              <CustomButton 
                btnType="button"
                title="Fund Campaign"
                styles={`w-full py-4 text-[18px] font-bold ${!address ? 'bg-[#3a3a43]' : 'bg-[#8c6dfd] hover:bg-[#6c4fb3]'}`}
                handleClick={handleDonate}
              />
              
              {!address && (
                <p className="mt-3 text-center text-[#eb4d4b] text-[12px] font-bold">
                  * Please connect your wallet first
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CHỨNG CHỈ SAU KHI DONATE */}
      <Certificate
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        donor={address}
        campaignId={state.pId}
        amount={amount}
        txHash={txHash}
      />
    </div>
  );
};

export default CampaignDetails;