import React, { createContext, useContext, useMemo } from "react";
import { useActiveAccount } from "thirdweb/react";
import { createThirdwebClient, getContract, prepareContractCall, sendTransaction, toWei } from "thirdweb";
import { sepolia } from "thirdweb/chains";
import axios from "axios";

const StateContext = createContext(null);
// Cấu hình API URL của bạn
const API_URL = "http://localhost:5000";

const client = createThirdwebClient({
  clientId: import.meta.env.VITE_THIRDWEB_CLIENT_ID,
});

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export const StateContextProvider = ({ children }) => {
  const account = useActiveAccount();
  const address = account?.address;

  const contract = useMemo(() => {
    return getContract({
      client,
      chain: sepolia,
      address: import.meta.env.VITE_CONTRACT_ADDRESS,
    });
  }, []);

  const getCampaigns = async (searchQuery = "") => {
      try {
        // Cần truyền params vào để Backend nhận được req.query.search
        const response = await axios.get(`${API_URL}/campaigns`, {
          params: { search: searchQuery } 
        });
        return response.data; 
      } catch (error) {
        console.error("Lỗi lấy danh sách campaign:", error);
        return [];
      }
    };

  const getDonations = async (pId) => {
    try {
      const response = await axios.get(`${API_URL}/campaigns/${pId}`);
      return response.data; 
    } catch (error) {
      console.error("Lấy donators thất bại:", error);
      return [];
    }
  };

  // --- WRITE FUNCTIONS (Vẫn giữ nguyên để User ký ví) ---

  const publishCampaign = async (form) => {
  if (!account) throw new Error("Wallet not connected");

  try {
    // THÊM LOG NÀY ĐỂ KIỂM TRA DỮ LIỆU
    console.log("Dữ liệu gửi lên Contract:", {
      title: form.title,
      target: form.target.toString(), // Wei
      deadline: BigInt(form.deadline),
      image: form.image,
      type: parseInt(form.type)
    });

    const transaction = prepareContractCall({
      contract,
      method: "function createCampaign(string _title, uint256 _target, uint256 _deadline, string _image, uint8 _type) returns (uint256)",
      params: [
        String(form.title),
        BigInt(form.target),      // Đảm bảo là BigInt
        BigInt(form.deadline),    // Đảm bảo là BigInt
        String(form.image),
        Number(form.type)
      ],
    });

    const receipt = await sendTransaction({ transaction, account });
    console.log("Transaction Receipt:", receipt);
    return receipt;
  } catch (error) {
    // LOG CHI TIẾT LỖI
    console.error("Lỗi chi tiết từ Thirdweb:", error);
    throw error;
  }
};

  const donate = async (pId, amount) => {
    if (!account) throw new Error("Wallet not connected");
    try {
      const transaction = prepareContractCall({
        contract,
        method: "function donateToCampaign(uint256 _id)",
        params: [pId],
        value: toWei(amount),
      });

      return await sendTransaction({ transaction, account });
    } catch (error) {
      console.error("Donate error:", error);
      throw error;
    }
  };

  const getUserCampaigns = async (userAddress) => {
  try {
    const response = await axios.get(`${API_URL}/users/${userAddress}/my-campaigns`);
    console.log("getUserCampaigns response:", response.data);
    return response.data || [];
  } catch (error) {
    console.error("Lỗi lấy campaign của tôi:", error);
    return [];
  }
};

const getMyDonations = async (userAddress) => {
  try {
    const response = await axios.get(`${API_URL}/users/${userAddress}/donations`);
    return response.data || [];
  } catch (error) {
    console.error("Lỗi lấy lịch sử đóng góp:", error);
    return [];
  }
};

  const approveCampaign = async (pId) => {
    try {
      const transaction = prepareContractCall({
        contract,
        method: "function approveCampaign(uint256 _id)",
        params: [BigInt(pId)],
      });

      console.log(transaction);

      const { transactionHash } = await sendTransaction({
        transaction,
        account,
      });

      console.log("Contract approved:", transactionHash);
      return true;
    } catch (error) {
      console.error("Approval failed:", error);
      return false;
    }
  };

  const getAllSystemDonations = async () => {
      try {
          const response = await axios.get(`${API_URL}/admin/all-donations`, {
              headers: { 'x-user-wallet': address }
          });
          return response.data;
      } catch (error) {
          return [];
      }
  };
  
  return (
    <StateContext.Provider
      value={{
        address,
        contract,
        isConnected: !!account,
        createCampaign: publishCampaign,
        getCampaigns,
        getUserCampaigns,
        donate,
        getDonations,
        getMyDonations,
        approveCampaign,
        getAllSystemDonations
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error(
      "useStateContext must be used within a StateContextProvider"
    );
  }
  return context;
};
