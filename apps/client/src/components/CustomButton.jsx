import React, {useState} from "react";
import {Link, useNavigate} from "react-router-dom";

const CustomButton = ({btnType, title, handleClick, styles}) => {
  return (
    <button
      type={btnType}
      className={`py-3 px-6 bg-[#8c6dfd] font-epilogue font-semibold text-[16px] leading-[26px] text-white min-h-[52px] px-4 rounded-[10px] ${styles}`}
      onClick={handleClick}
    >
      {title}
    </button>
    )
}

export default CustomButton;