import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying from:", deployer.address);

  const factory = await hre.ethers.deployContract("StarFactory", [], { signer: deployer });
  await factory.waitForDeployment();
  console.log("StarFactory deployed to:", await factory.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
