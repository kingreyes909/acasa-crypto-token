import { useState } from "react";
import { ethers } from "ethers";

export default function DonationPage() {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");

  const donateETH = async () => {
    if (!window.ethereum) return setStatus("No web3 wallet found");
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const donationAddress = prompt('Paste Donation contract address (for demo):');
      if (!donationAddress) return setStatus('Donation address required');

      const donationAbi = [
        'function donateETH() payable',
      ];
      const contract = new ethers.Contract(donationAddress, donationAbi, signer);
      const tx = await contract.donateETH({ value: ethers.parseEther(amount) });
      setStatus('Transaction sent: ' + tx.hash);
      await tx.wait();
      setStatus('Donation confirmed: ' + tx.hash);
    } catch (err) {
      console.error(err);
      setStatus('Error: ' + (err.message || err));
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Donate (Test/Demo)</h2>
      <p>Donations are voluntary. ACT is an acknowledgement token only — it confers no ownership, dividends, or governance.</p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount in ETH (e.g. 0.01)" />
        <button onClick={donateETH}>Donate ETH</button>
      </div>
      <div>Status: {status}</div>
    </div>
  );
}
