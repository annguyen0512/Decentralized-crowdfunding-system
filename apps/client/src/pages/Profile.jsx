import React, { useState, useEffect } from "react";
import { useStateContext } from "../context";
import { DisplayCampaigns, DisplayDonations } from "../components";

const Profile = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [campaigns, setCampaigns] = useState([]);
    const [donations, setDonations] = useState([]);
    const { address, getCampaigns, getMyDonations } = useStateContext();

    const fetchProfileData = async () => {
        if (!address) return;
        
        setIsLoading(true);
        try {
            // Truyền address hiện tại vào hàm gọi API
            const [campaignData, donationData] = await Promise.all([
                getCampaigns(),
                getMyDonations(address)
            ]);
            
            setCampaigns(campaignData);
            setDonations(donationData);
        } catch (error) {
            console.error("Error fetching profile data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfileData();
    }, [address]);

    if (!address) {
        return (
            <div className="flex justify-center items-center h-[400px]">
                <h1 className="font-epilogue font-bold text-white text-[18px]">
                    Please connect your wallet to view your profile.
                </h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-[40px]">
            <DisplayCampaigns
                title="Your Created Campaigns"
                isLoading={isLoading}
                campaigns={campaigns}
            />
            
            <div className="w-full h-[1px] bg-[#3a3a43] mt-4" />

            <DisplayDonations
                title="Your Donation History"
                isLoading={isLoading}
                donations={donations}
            />
        </div>
    );
}

export default Profile;