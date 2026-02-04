import React from "react";
import { X } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";

const Certificate = ({
  isOpen,
  onClose,
  donor,
  campaignId,
  amount,
  txHash,
  tokenId,
}) => {
  if (!isOpen) return null;

  const NFT_ADDRESS = import.meta.env.VITE_NFT_CERTIFICATE_CONTRACT_ADDRESS;

  const thirdwebUrl = tokenId
    ? `https://thirdweb.com/sepolia/${NFT_ADDRESS}/nfts/${tokenId}`
    : `https://thirdweb.com/sepolia/${NFT_ADDRESS}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="
              bg-[#1c1c24] rounded-xl p-6
              w-[92%] sm:w-[420px]
              max-h-[90vh] overflow-y-auto
              relative
            "
            initial={{ scale: 0.85, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, y: 40 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            {/* Title */}
            <h2 className="text-white text-xl font-semibold text-center">
              🎉 Donation Certificate
            </h2>

            {/* QR Code */}
            <div className="flex justify-center mt-4">
              <div className="w-[120px] sm:w-[150px]">
                <QRCodeCanvas
                  value={thirdwebUrl}
                  size={150}
                  className="w-full h-auto bg-white p-2 rounded"
                />
              </div>
            </div>

            <p className="text-center text-xs text-[#808191] mt-2">
              Scan to view your NFT certificate on thirdweb
            </p>

            {/* Info */}
            <div className="mt-6 space-y-2 text-[#b2b3bd] text-sm break-all">
              <p>
                <span className="text-white">Donor:</span> {donor}
              </p>
              <p>
                <span className="text-white">Campaign ID:</span> #{campaignId}
              </p>
              <p>
                <span className="text-white">Amount:</span> {amount} ETH
              </p>
              {tokenId && (
                <p>
                  <span className="text-white">Certificate NFT:</span> #{tokenId}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-3">
              {tokenId ? (
                <a
                  href={thirdwebUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center bg-[#2c2f32] text-white py-2 rounded-lg hover:bg-[#3a3a43]"
                >
                  View Certificate on thirdweb
                </a>
              ) : (
                <p className="text-center text-xs text-yellow-400">
                  ⏳ Certificate NFT is sending to you soon...
                </p>
              )}

              {txHash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-xs text-[#808191] underline"
                >
                  View transaction on Etherscan
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Certificate;
