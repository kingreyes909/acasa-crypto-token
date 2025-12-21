require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");

/***********************************************
 * Hardhat config - local & testnets
 * Set RPC URLs and PRIVATE_KEY in a .env file if you plan to deploy to testnets
 ***********************************************/
module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {},
    // example for Base testnet or Arbitrum Goerli — set via .env and uncomment
    // base: {
    //   url: process.env.BASE_RPC_URL || "",
    //   accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    // }
  }
};
