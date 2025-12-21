const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AcasaToken + Donation", function () {
  let Acasa, Donation, acasa, donation, owner, addr1;

  beforeEach(async () => {
    [owner, addr1] = await ethers.getSigners();

    Acasa = await ethers.getContractFactory("AcasaToken");
    acasa = await Acasa.deploy(ethers.parseUnits("0", 18), owner.address);
    await acasa.waitForDeployment();

    Donation = await ethers.getContractFactory("Donation");
    donation = await Donation.deploy(acasa.target, owner.address, ethers.ZeroAddress);
    await donation.waitForDeployment();

    // set donation contract as minter
    await acasa.addMinter(donation.target);
  });

  it("should mint tokens when donating ETH", async function () {
    const donateAmount = ethers.parseEther("0.1");
    const tokensPerEth = await donation.tokensPerEth();
    const expectedTokens = (donateAmount * tokensPerEth) / ethers.parseEther("1");

    await donation.connect(addr1).donateETH({ value: donateAmount });
    const balance = await acasa.balanceOf(addr1.address);
    expect(balance).to.equal(expectedTokens);
  });

  it("should prevent transfers between addresses (non-transferable)", async function () {
    const donateAmount = ethers.parseEther("0.05");
    await donation.connect(addr1).donateETH({ value: donateAmount });
    const bal = await acasa.balanceOf(addr1.address);
    await expect(acasa.connect(addr1).transfer(owner.address, 1)).to.be.revertedWith("AcasaToken: non-transferable (donation receipt)");
  });
});
