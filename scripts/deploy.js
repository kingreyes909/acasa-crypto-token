const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const initialSupply = hre.ethers.parseUnits("0", 18);
  const Acasa = await hre.ethers.deployContract("AcasaToken", [initialSupply, deployer.address]);
  await Acasa.waitForDeployment();
  console.log("AcasaToken deployed to:", Acasa.target);

  const Donation = await hre.ethers.deployContract("Donation", [Acasa.target, deployer.address, hre.ethers.ZeroAddress]);
  await Donation.waitForDeployment();
  console.log("Donation deployed to:", Donation.target);

  // grant minter role by setting Donation contract as minter: owner (deployer) calls addMinter
  const addMinterTx = await Acasa.addMinter(Donation.target);
  await addMinterTx.wait();
  console.log("Donation contract added as minter");

  console.log("Done. Update .env and hardhat config to deploy to public testnets.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
