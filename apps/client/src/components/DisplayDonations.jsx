import React from "react";
import { loader } from "../assets";
import { ethers } from "ethers";

const DonationCard = ({ campaignId, amount, timestamp, campaignTitle }) => {
  const date = new Date(timestamp).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div className="flex flex-col w-full sm:w-[280px] rounded-[15px] bg-[#1c1c24] p-4 shadow-lg border border-[#3a3a43] hover:border-[#4acd8d] transition-all">
      <div className="flex flex-row items-center justify-between mb-3">
        <span className="px-3 py-1 bg-[#13131a] rounded-[10px] text-[#4acd8d] font-epilogue font-bold text-[12px] uppercase">
          Donated
        </span>
        <p className="font-epilogue font-medium text-[12px] text-[#808191]">{date}</p>
      </div>

      <div className="block mb-4">
        {/* Lấy title từ object campaignId (nếu dùng populate) hoặc từ trường campaignTitle */}
        <h3 className="font-epilogue font-semibold text-[16px] text-white text-left leading-[22px] truncate">
          {campaignId?.title || campaignTitle || "Unknown Campaign"}
        </h3>
        <p className="mt-[5px] font-epilogue font-normal text-[#808191] text-[12px]">
          Campaign ID: {typeof campaignId === 'object' ? campaignId._id : campaignId}
        </p>
      </div>

      <div className="flex items-center gap-3 bg-[#13131a] p-3 rounded-[10px]">
        <div className="w-8 h-8 rounded-full bg-[#8c6dfd] flex justify-center items-center font-bold text-white">
          Ξ
        </div>
        <div>
          <p className="font-epilogue font-bold text-[16px] text-white">
            {amount ? ethers.formatEther(amount) : "0"} ETH
          </p>
          <p className="font-epilogue text-[10px] text-[#808191] uppercase">Amount Contributed</p>
        </div>
      </div>
    </div>
  );
};

const DisplayDonations = ({ title, isLoading, donations }) => {
  return (
    <div>
      <h1 className="font-epilogue font-semibold text-[18px] text-white text-left">
        {title} <span className="text-[#4b5264]">({donations?.length || 0})</span>
      </h1>

      <div className="flex flex-wrap mt-[20px] gap-[26px]">
        {/* Loader khi đang lấy dữ liệu */}
        {isLoading && (
          <img src={loader} alt="loader" className="w-[100px] h-[100px] object-contain mx-auto" />
        )}

        {/* Thông báo nếu chưa có donation nào */}
        {!isLoading && donations?.length === 0 && (
          <div className="w-full flex justify-center py-10 bg-[#1c1c24] rounded-[15px] border border-dashed border-[#3a3a43]">
            <p className="font-epilogue font-semibold text-[14px] leading-[30px] text-[#818183]">
              You haven't made any contributions yet.
            </p>
          </div>
        )}

        {/* Render danh sách DonationCard */}
        {!isLoading &&
          donations?.length > 0 &&
          donations.map((donation, index) => (
            <DonationCard key={donation._id || index} {...donation} />
          ))}
      </div>
    </div>
  );
};

export default DisplayDonations;