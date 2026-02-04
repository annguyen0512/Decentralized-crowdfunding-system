import React from "react";
import { useNavigate } from "react-router-dom";
import { Certificate } from "."; // Đảm bảo component Certificate đã sẵn sàng
import { loader } from "../assets";

const DisplayCertificates = ({ title, isLoading, certificates }) => {
  const navigate = useNavigate();

  const handleNavigate = (certificate) => {
    // Nếu certificate có tokenId (đã mint NFT), hướng tới trang NFT
    // Nếu không, có thể hướng tới trang chi tiết campaign đó
    if (certificate.tokenId) {
      navigate(`/certificate/${certificate.tokenId}`, { state: certificate });
    } else {
      navigate(`/campaign-details/${certificate.campaignId}`, { state: certificate });
    }
  };

  return (
    <div>
      <h1 className="font-epilogue font-semibold text-[18px] text-white text-left">
        {title} <span className="text-[#818183]">({certificates.length})</span>
      </h1>

      <div className="flex flex-wrap mt-[20px] gap-[26px]">
        {/* Trạng thái đang tải */}
        {isLoading && (
          <div className="flex justify-center w-full">
            <img
              src={loader}
              alt="loader"
              className="w-[100px] h-[100px] object-contain"
            />
          </div>
        )}

        {/* Trạng thái không có dữ liệu */}
        {!isLoading && certificates.length === 0 && (
          <div className="flex flex-col items-center justify-center w-full py-10 bg-[#1c1c24] rounded-[15px] border border-dashed border-[#3a3a43]">
            <p className="font-epilogue font-semibold text-[14px] leading-[30px] text-[#818183]">
              You haven't made any donations yet. 
            </p>
            <p className="font-epilogue text-[12px] text-[#4b5264]">
              Supporting a campaign to receive your first certificate!
            </p>
          </div>
        )}

        {/* Hiển thị danh sách */}
        {!isLoading &&
          certificates.length > 0 &&
          certificates.map((certificate, index) => (
            <Certificate
              // Sử dụng _id từ MongoDB hoặc index làm key nếu tokenId chưa có
              key={certificate._id || certificate.tokenId || index} 
              {...certificate}
              // Truyền thêm props nếu component Certificate cần format khác
              amountDonated={certificate.amount} 
              campaignTitle={certificate.campaignTitle}
              handleClick={() => handleNavigate(certificate)}
            />
          ))}
      </div>
    </div>
  );
};

export default DisplayCertificates;