import React, {useState} from "react";
import {Link, useNavigate} from "react-router-dom";

const FormField = ({LabelName, placeholder, inputType, isTextAre, value, handleChange}) => {
  return (
        <label className="flex-1 w-full flex flex-col">
            {LabelName && (
                <span className="font-epilogue font-medium text-[14px] leading-[22px] text-[#808191] mb-[10px]">
                    {LabelName}
                </span>
            )}
            {isTextAre ? (
                <textarea
                    required
                    placeholder={placeholder}
                    value={value}
                    rows={10}
                    onChange={handleChange}
                    className="py-[15px] sm:px-[25px] px-[15px] outline-none border-[1px] border-[#3a3a43] bg-transparent font-epilogue font-normal text-white text-[14px] placeholder:text-[#4b5264] rounded-[10px] sm:min-w-[300px]"
                />
            ) : (
                <input
                    required
                    type={inputType}
                    step="0.1"
                    placeholder={placeholder}
                    value={value}
                    onChange={handleChange}
                    className="py-[15px] sm:px-[25px] px-[15px] outline-none border-[1px] border-[#3a3a43] bg-transparent font-epilogue font-normal text-white text-[14px] placeholder:text-[#4b5264] rounded-[10px] sm:min-w-[300px]"
                />
            )}
        </label>
    )
}

export default FormField;