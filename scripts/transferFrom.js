const hre = require("hardhat");

// Dán địa chỉ contract của bạn
const contractAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

async function main() {
  const [owner, spender, recipient] = await hre.ethers.getSigners();

  console.log("Owner:", owner.address);
  console.log("Spender:", spender.address);
  console.log("Recipient:", recipient.address);

  const MyToken = await hre.ethers.getContractFactory("MyToken");
  const token = MyToken.attach(contractAddress);

  // Kiểm tra allowance
  const allowance = await token.allowance(owner.address, spender.address);
  console.log(`Allowance: ${hre.ethers.formatEther(allowance)} MTK`);

  if (allowance === 0n) {
    console.log("❌ Spender chưa được approve. Hãy approve trong web trước!");
    return;
  }

  const amount = hre.ethers.parseEther("50");

  if (allowance < amount) {
    console.log("❌ Allowance không đủ.");
    return;
  }

  console.log(
    `➡️ Spender đang chuyển ${hre.ethers.formatEther(amount)} MTK ...`
  );

  // ✅ Spender gọi transferFrom (chuẩn ERC20)
  const tx = await token
    .connect(spender)
    .transferFrom(owner.address, recipient.address, amount);
  await tx.wait();

  console.log("✅ Giao dịch thành công!");

  // Kiểm tra lại số dư
  const ownerBal = await token.balanceOf(owner.address);
  const recBal = await token.balanceOf(recipient.address);
  const newAllowance = await token.allowance(owner.address, spender.address);

  console.log(`Owner balance: ${hre.ethers.formatEther(ownerBal)} MTK`);
  console.log(`Recipient balance: ${hre.ethers.formatEther(recBal)} MTK`);
  console.log(
    `Remaining allowance: ${hre.ethers.formatEther(newAllowance)} MTK`
  );
}

main().catch(console.error);
