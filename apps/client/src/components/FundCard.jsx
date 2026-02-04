import React from "react";
import { formatEther } from "ethers"; 
import { tagType, thirdweb } from "../assets";
import { daysLeft } from "../utils";

export const FundCard = ({ 
  owner, 
  title, 
  description, 
  target, 
  deadline, 
  amountCollected, 
  image, 
  status, 
  handleClick 
}) => {
  const remainingDays = daysLeft(deadline);

  // Helper map status sang Label và Màu sắc text
  const getStatusInfo = (status) => {
    switch (status) {
      case 0: return { label: "PENDING", color: "text-[#33FFFF]" };
      case 1: return { label: "ACTIVE", color: "text-[#4acd8d]" };
      case 2: return { label: "SUCCESS", color: "text-[#FFCC66]" };
      case 3: return { label: "ENDED", color: "text-[#b2b3bd]" };
      default: return { label: "Unknown", color: "text-[#808191]" };
    }
  };

  const statusInfo = getStatusInfo(status);

  const calculateBarPercentage = (goal, raised) => {
    const percentage = Math.round((Number(raised) * 100) / Number(goal));
    return percentage > 100 ? 100 : percentage;
  };

  const percentage = calculateBarPercentage(target, amountCollected);

  return (
    <div className="sm:w-[288px] w-full rounded-[15px] bg-[#1c1c24] cursor-pointer" onClick={handleClick}>
      <img src={image} alt="fund" className="w-full h-[158px] object-cover rounded-[15px]"/>

      <div className="flex flex-col p-4">
        {/* --- DÒNG TAG & STATUS --- */}
        <div className="flex flex-row items-center justify-between mb-[18px]">
          <div className="flex flex-row items-center">
            <img src={tagType} alt="tag" className="w-[17px] h-[17px] object-contain"/>
            <p className="ml-[12px] mt-[2px] font-epilogue font-medium text-[12px] text-[#808191]">Campaign</p>
          </div>
          
          {/* Status nằm bên phải ngang hàng với "Campaign" */}
          <div className={`flex flex-row items-center`}>
             <span className={`w-2 h-2 rounded-full mr-2 ${statusInfo.color.replace('text', 'bg')}`} />
             <p className={`font-epilogue font-bold text-[11px] uppercase ${statusInfo.color}`}>
                {statusInfo.label}
             </p>
          </div>
        </div>

        <div className="block">
          <h3 className="font-epilogue font-semibold text-[16px] text-white text-left leading-[26px] truncate">{title}</h3>
          <p className="mt-[5px] font-epilogue font-normal text-[#808191] text-left leading-[18px] truncate">{description}</p>
        </div>

        {/* PROGRESS BAR */}
        <div className="relative w-full h-[5px] bg-[#3a3a43] mt-[20px] rounded-full overflow-hidden">
            <div 
                className="absolute top-0 left-0 h-full bg-[#4acd8d] transition-all duration-500"
                style={{ width: `${percentage}%` }}
            />
        </div>

        <div className="flex justify-between flex-wrap mt-[15px] gap-2">
          <div className="flex flex-col">
            <h4 className="font-epilogue font-semibold text-[14px] text-[#b2b3bd]">
               {amountCollected ? formatEther(amountCollected) : "0"}
            </h4>
            <p className="mt-[3px] font-epilogue font-normal text-[12px] text-[#808191] leading-[18px] sm:max-w-[120px] truncate">
              Raised of {target ? formatEther(target) : "0"}
            </p>
          </div>
          <div className="flex flex-col">
            <h4 className="font-epilogue font-semibold text-[14px] text-[#b2b3bd]">
              {remainingDays > 0 ? remainingDays : "0"}
            </h4>
            <p className="mt-[3px] font-epilogue font-normal text-[12px] text-[#808191] leading-[18px] sm:max-w-[120px] truncate">Days left</p>
          </div>
        </div>

        <div className="flex items-center mt-[20px] gap-[12px]">
          <div className="w-[30px] h-[30px] rounded-full flex justify-center items-center bg-[#13131a]">
            <img src={thirdweb} alt="user" className="w-1/2 h-1/2 object-contain"/>
          </div>
          <p className="flex-1 font-epilogue font-normal text-[12px] text-[#808191] truncate">
            by <span className="text-[#b2b3bd]">{owner}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default FundCard;