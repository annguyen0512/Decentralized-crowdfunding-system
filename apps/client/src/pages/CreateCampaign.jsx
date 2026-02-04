import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { checkIfImage } from "../utils";
import { CustomButton, FormField, Loader } from "../components";
import { useStateContext } from "../context";

const CreateCampaign = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { createCampaign } = useStateContext();
  
  const [form, setForm] = useState({
    title: "",
    target: "",
    deadline: "",
    image: "",
    type: "0", // KeepItAll (0)
  });

  const handleFormFieldChange = (fieldName, e) => {
    setForm({ ...form, [fieldName]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const deadlineTimestamp = Math.floor(new Date(form.deadline).getTime() / 1000);
    if (deadlineTimestamp <= Math.floor(Date.now() / 1000)) {
      return alert("Deadline must be in the future!");
    }

    checkIfImage(form.image, async (exists) => {
      if (exists) {
        setIsLoading(true);
        try {
          await createCampaign({
            ...form,
            target: ethers.parseUnits(form.target, 18),
            deadline: deadlineTimestamp,
          });
          setIsLoading(false);
          navigate("/");
        } catch (error) {
          console.error("Transaction detail:", error);
          setIsLoading(false);
        }
      } else {
        alert("Provide valid image URL");
      }
    });
  };

  return (
    <div className="bg-[#1c1c24] flex justify-center items-center flex-col rounded-[10px] sm:p-10 p-4">
      {isLoading && <Loader />}
      
      <div className="flex justify-center items-center p-[16px] sm:min-w-[380px] rounded-[10px] mb-10">
        <h1 className="font-epilogue font-bold sm:text-[25px] text-[18px] text-white">Start new campaign</h1>
      </div>

      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-[30px]">
        <div className="flex flex-wrap gap-[40px]">
          <FormField
            LabelName="Campaign Title *"
            placeholder="Write a catchy title"
            inputType="text"
            value={form.title}
            handleChange={(e) => handleFormFieldChange("title", e)}
          />
          
          {/* Custom Select for Campaign Type */}
          <div className="flex-1 w-full flex flex-col">
            <span className="font-epilogue font-medium text-[14px] leading-[22px] text-[#808191] mb-[10px]">Campaign Type *</span>
            <select
              value={form.type}
              onChange={(e) => handleFormFieldChange("type", e)}
              className="py-[15px] sm:px-[25px] px-[15px] outline-none border-[1px] border-[#3a3a43] bg-transparent font-epilogue text-white text-[14px] placeholder:text-[#4b5264] rounded-[10px]"
            >
              <option value="0" className="bg-[#1c1c24]">Keep It All (Flexible)</option>
              <option value="1" className="bg-[#1c1c24]">All Or Nothing (Fixed)</option>
              <option value="2" className="bg-[#1c1c24]">Milestone Based</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-[40px]">
          <FormField
            LabelName="Goal (ETH) *"
            placeholder="0.50"
            inputType="number"
            step="0.01"
            value={form.target}
            handleChange={(e) => handleFormFieldChange("target", e)}
          />
          <FormField
            LabelName="End Date *"
            inputType="date"
            value={form.deadline}
            handleChange={(e) => handleFormFieldChange("deadline", e)}
          />
        </div>

        <FormField
          LabelName="Campaign Image *"
          placeholder="Place image URL"
          inputType="url"
          value={form.image}
          handleChange={(e) => handleFormFieldChange("image", e)}
        />

        <div className="flex justify-center items-center mt-[40px]">
          <CustomButton
            btnType="submit"
            title="Submit Campaign"
            styles="bg-[#1dc071] w-full"
          />
        </div>
      </form>
    </div>
  );
};

export default CreateCampaign;