import { useState, useEffect } from "react";
import { ethers } from "ethers";
import MyTokenABI from "./MyToken.json";
import "./App.css";

// 🏦 Địa chỉ contract ERC20 của bạn (sửa lại cho đúng)
const contractAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

function App() {
  const [contract, setContract] = useState(null);
  const [userAddress, setUserAddress] = useState("");
  const [history, setHistory] = useState([]);

  // 1️⃣ Kết nối ví MetaMask
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Vui lòng cài MetaMask!");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const userAddr = await signer.getAddress();
    setUserAddress(userAddr);

    const token = new ethers.Contract(contractAddress, MyTokenABI.abi, signer);
    setContract(token);

    console.log("🔗 Đã kết nối ví:", userAddr);
  };

  // 2️⃣ Approve spender
  const handleApprove = async (e) => {
    e.preventDefault();
    const spender = e.target.spender.value;
    const amount = ethers.parseEther(e.target.amount.value);

    try {
      const tx = await contract.approve(spender, amount);
      await tx.wait();
      alert("✅ Approve thành công!");
      e.target.reset();
      await loadHistory();
    } catch (err) {
      console.error(err);
      alert("❌ Approve thất bại!");
    }
  };

  // 3️⃣ Lịch sử giao dịch
  const loadHistory = async () => {
    if (!contract || !userAddress) return;

    const provider = contract.runner.provider;

    const filterFrom = contract.filters.Transfer(userAddress, null);
    const filterTo = contract.filters.Transfer(null, userAddress);

    const [eventsFrom, eventsTo] = await Promise.all([
      contract.queryFilter(filterFrom, 0, "latest"),
      contract.queryFilter(filterTo, 0, "latest"),
    ]);

    const all = await Promise.all(
      [...eventsFrom, ...eventsTo].map(async (e) => {
        const block = await provider.getBlock(e.blockNumber);
        const date = new Date(block.timestamp * 1000);
        return {
          hash: e.transactionHash,
          from: e.args.from,
          to: e.args.to,
          value: ethers.formatEther(e.args.value),
          block: e.blockNumber,
          time: date.toLocaleString("vi-VN"), // hiển thị ngày giờ kiểu Việt Nam
        };
      })
    );

    // Loại trùng hash
    const unique = Array.from(new Map(all.map((e) => [e.hash, e])).values());
    unique.sort((a, b) => b.block - a.block);
    setHistory(unique);
  };

  // 4️⃣ Lắng nghe event mới
  useEffect(() => {
    if (!contract || !userAddress) return;

    loadHistory();

    const listener = (from, to, value, event) => {
      if (from === userAddress || to === userAddress) {
        const newTx = {
          hash: event.log.transactionHash,
          from,
          to,
          value: ethers.formatEther(value),
          block: event.log.blockNumber,
        };
        setHistory((prev) => [newTx, ...prev]);
      }
    };

    contract.on("Transfer", listener);
    return () => contract.off("Transfer", listener);
  }, [contract, userAddress]);

  // 5️⃣ Spender thực hiện transferFrom (trực tiếp trên web)
  const handleTransferFrom = async (e) => {
    e.preventDefault();
    const from = e.target.from.value;
    const to = e.target.to.value;
    const amount = ethers.parseEther(e.target.amount.value);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const spenderAddress = await signer.getAddress();

      const token = new ethers.Contract(
        contractAddress,
        MyTokenABI.abi,
        signer
      );

      const allowance = await token.allowance(from, spenderAddress);
      if (allowance < amount) {
        alert("❌ Allowance không đủ. Hãy approve trước!");
        return;
      }

      const tx = await token.transferFrom(from, to, amount);
      await tx.wait();

      alert("✅ TransferFrom thành công!");
      e.target.reset();
      await loadHistory(); // cập nhật lịch sử ngay
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi gọi transferFrom!");
    }
  };

  // Giao diện
  if (!userAddress)
    return (
      <button onClick={connectWallet} style={{ padding: "10px" }}>
        🔗 Kết nối ví MetaMask
      </button>
    );

  return (
    <div className="container">
      <div style={{ padding: 20 }}>
        <h2>💰 MyToken - Approve & TransferFrom & History</h2>
        <p>👤 Địa chỉ ví hiện tại: {userAddress}</p>

        <hr />
        <h3>✅ Cấp phép Spender</h3>
        <form onSubmit={handleApprove}>
          <input
            name="spender"
            placeholder="Địa chỉ spender"
            style={{ width: 400 }}
            required
          />
          <input
            name="amount"
            placeholder="Số lượng (MTK)"
            style={{ width: 120, marginLeft: 10 }}
            required
          />
          <button type="submit" style={{ marginLeft: 10 }}>
            Approve
          </button>
        </form>

        <hr />
        <h3>➡️ Spender thực hiện TransferFrom</h3>
        <form onSubmit={handleTransferFrom}>
          <input
            name="from"
            placeholder="Địa chỉ owner"
            style={{ width: 400 }}
            required
          />
          <input
            name="to"
            placeholder="Địa chỉ người nhận"
            style={{ width: 400, marginLeft: 10 }}
            required
          />
          <input
            name="amount"
            placeholder="Số lượng (MTK)"
            style={{ width: 120, marginLeft: 10 }}
            required
          />
          <button type="submit" style={{ marginLeft: 10 }}>
            TransferFrom
          </button>
        </form>

        <hr />
        <h3>📜 Lịch sử giao dịch</h3>
        {history.length === 0 ? (
          <p>Chưa có giao dịch nào.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {history.map((tx) => (
              <li
                key={tx.hash}
                style={{
                  borderBottom: "1px solid #ccc",
                  marginBottom: 8,
                  paddingBottom: 4,
                }}
              >
                <div>
                  <strong>Hash:</strong> {tx.hash.slice(0, 10)}...
                </div>
                <div>
                  <strong>From:</strong> {tx.from}
                </div>
                <div>
                  <strong>To:</strong> {tx.to}
                </div>
                <div>
                  <strong>Value:</strong> {tx.value} MTK
                </div>
                <div>
                  <strong>Thời gian:</strong> {tx.time}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
