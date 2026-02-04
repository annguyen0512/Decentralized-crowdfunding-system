import React, { useState, useEffect } from 'react';
import { useStateContext } from '../context';
import { Loader, CustomButton } from '../components';
import { ethers } from 'ethers';

const Admin = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('campaigns');
    const [campaigns, setCampaigns] = useState([]);
    const [donations, setDonations] = useState([]);
    
    const { address, getCampaigns, getAllSystemDonations, updateCampaignStatus, approveCampaign } = useStateContext();
    const ADMIN_WALLET = "0x0c9812522533CebA4Cc0088B9Cdc74ab80a703CE".toLowerCase();

    const fetchData = async () => {
        setIsLoading(true);
        if (activeTab === 'campaigns') {
            const data = await getCampaigns();
            setCampaigns(data);
        } else {
            const data = await getAllSystemDonations();
            setDonations(data);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        if (address?.toLowerCase() === ADMIN_WALLET) {
            fetchData();
        }
    }, [address, activeTab]);


    const handleApproveCampaign = async (pId) => {
    setIsLoading(true);
    try {
        const success = await approveCampaign(pId);
        if (success) {
            alert("Campaign Approved Successfully!");
            await fetchData();
        }
    } catch (error) {
        console.error(error);
    } finally {
        setIsLoading(false);
    }
};

    if (address?.toLowerCase() !== ADMIN_WALLET) {
        return <div className="text-white text-center mt-20 font-bold text-2xl">403 - Unauthorized Access</div>;
    }

    return (
        <div className="flex flex-col gap-10">
            {isLoading && <Loader />}
            
            <div className="flex justify-between items-center">
                <h1 className="font-epilogue font-bold text-2xl text-white">Admin Dashboard</h1>
                <div className="flex bg-[#1c1c24] p-1 rounded-lg">
                    <button 
                        onClick={() => setActiveTab('campaigns')}
                        className={`px-6 py-2 rounded-lg font-epilogue transition-all ${activeTab === 'campaigns' ? 'bg-[#8c6dfd] text-white' : 'text-[#808191]'}`}
                    >Campaigns</button>
                    <button 
                        onClick={() => setActiveTab('donations')}
                        className={`px-6 py-2 rounded-lg font-epilogue transition-all ${activeTab === 'donations' ? 'bg-[#8c6dfd] text-white' : 'text-[#808191]'}`}
                    >Donations</button>
                </div>
            </div>

            {activeTab === 'campaigns' ? (
                <div className="grid grid-cols-1 gap-4">
                    {campaigns.map((camp) => (
                        <div key={camp.campaignId} className="bg-[#1c1c24] p-4 rounded-xl flex justify-between items-center border border-[#3a3a43]">
                            <div>
                                <h3 className="text-white font-bold text-lg">{camp.title}</h3>
                                <p className="text-[#808191] text-sm">Owner: {camp.owner}</p>
                                <p className={`text-sm font-bold mt-1 ${
                                    camp.status === 0 ? 'text-[#33FFFF]' : 
                                    camp.status === 1 ? 'text-[#4acd8d]' : 
                                    camp.status === 2 ? 'text-[#FFCC66]' : 
                                    'text-[#CCCCCC]'}`}>
                                    Status: {
                                        camp.status === 0 ? 'Pending' : 
                                        camp.status === 1 ? 'Active' : 
                                        camp.status === 2 ? 'Success' : 'Ended'
                                    }
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {camp.status === 0 && (
                                    <CustomButton btnType="button" title="Approve" styles="bg-[#33CC33]" handleClick={() => handleApproveCampaign(camp.campaignId)} />
                                )}
                                {camp.status === 1 && (
                                    <CustomButton btnType="button" title="Stop" styles="bg-[#ea4335]" handleClick={() => handleStatusUpdate(camp.campaignId)} />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-[#1c1c24] rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#3a3a43] text-[#FFFFFF] uppercase text-xs">
                            <tr>
                                <th className="p-4">Donor</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Campaign</th>
                                <th className="p-4">Date</th>
                            </tr>
                        </thead>
                        <tbody className="text-white">
                            {donations.map((don, i) => (
                                <tr key={i} className="border-b border-[#3a3a43] hover:bg-[#2c2f32]">
                                    <td className="p-4 text-xs">{don.donor.slice(0, 10)}...</td>
                                    <td className="p-4 font-bold text-[#4acd8d]">{don.amount} wei</td>
                                    <td className="p-4">{don.campaignTitle}</td>
                                    <td className="p-4 text-sm text-[#808191]">{new Date(don.timestamp).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Admin;