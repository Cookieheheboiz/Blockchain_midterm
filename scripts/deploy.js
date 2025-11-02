const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with account:", deployer.address);

  const MyToken = await hre.ethers.getContractFactory("MyToken");
  const token = await MyToken.deploy(1000); // tạo 1000 token ban đầu

  // Chờ hợp đồng được deploy
  await token.waitForDeployment();

  // Lấy địa chỉ hợp đồng đã triển khai
  const address = await token.getAddress();
  console.log("Token deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
