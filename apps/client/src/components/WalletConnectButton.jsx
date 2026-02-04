import { ConnectButton } from "thirdweb/react";
import { createThirdwebClient } from "thirdweb";
import { createWallet, inAppWallet } from "thirdweb/wallets";

const client = createThirdwebClient({
  clientId: "57b00575cd0e7aaabb9d1130f52a2bc5",
});
const wallets = [
  inAppWallet(),
  createWallet("io.metamask"),
  createWallet("com.coinbase.wallet"),
  createWallet("me.rainbow"),
];

function WalletConnectButton() {
  return (
    <ConnectButton client={client} wallets={wallets} />
  );
}

export default WalletConnectButton;