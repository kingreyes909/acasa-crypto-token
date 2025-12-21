// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IAcasaToken {
    function mint(address to, uint256 amount) external;
}

/**
 * @title Donation contract
 * @dev Accepts ETH and ERC20 (stablecoin) donations and mints ACT receipt tokens.
 *      Funds are held in this contract and can be withdrawn by the owner to a treasury address.
 *      IMPORTANT: This contract is for test / demo purposes. Do not use in production without audit and legal review.
 */
contract Donation is Ownable {
    IAcasaToken public token;
    address public treasury;
    IERC20 public stablecoin; // optional USDC-like token

    // token units per wei (for ETH donations) and per stablecoin base unit
    uint256 public tokensPerEth; // how many ACT per 1 ETH (configurable)
    uint256 public tokensPerStable; // how many ACT per 1 stablecoin unit (e.g., 1 USDC)

    event DonatedETH(address indexed donor, uint256 ethAmount, uint256 tokenAmount);
    event DonatedERC20(address indexed donor, address tokenAddress, uint256 amount, uint256 tokenAmount);
    event Withdrawn(address indexed to, uint256 ethAmount);
    event WithdrawnERC20(address indexed to, address tokenAddress, uint256 amount);

    constructor(address tokenAddress, address treasuryAddress, address stablecoinAddress) {
        require(tokenAddress != address(0), "Donation: token address required");
        token = IAcasaToken(tokenAddress);
        treasury = treasuryAddress == address(0) ? msg.sender : treasuryAddress;
        stablecoin = IERC20(stablecoinAddress);

        // default rates (developer can change)
        tokensPerEth = 1000; // e.g., 1 ETH -> 1000 ACT as receipt
        tokensPerStable = 1; // e.g., 1 USDC -> 1 ACT
    }

    receive() external payable {
        donateETH();
    }

    function setRates(uint256 _tokensPerEth, uint256 _tokensPerStable) external onlyOwner {
        tokensPerEth = _tokensPerEth;
        tokensPerStable = _tokensPerStable;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Donation: invalid treasury");
        treasury = _treasury;
    }

    function donateETH() public payable {
        require(msg.value > 0, "Donation: no ETH sent");
        // mint tokens proportional to ETH sent
        uint256 tokenAmount = (msg.value * tokensPerEth) / (1 ether);
        if (tokenAmount > 0) {
            token.mint(msg.sender, tokenAmount);
        }
        emit DonatedETH(msg.sender, msg.value, tokenAmount);
    }

    function donateERC20(uint256 amount) external {
        require(amount > 0, "Donation: zero amount");
        // transfer stablecoin to this contract
        require(stablecoin.transferFrom(msg.sender, address(this), amount), "Donation: transfer failed");
        // tokenAmount uses stablecoin base units (assumes stablecoin has 6 or 18 decimals depending on token)
        uint256 tokenAmount = (amount * tokensPerStable) / (1);
        if (tokenAmount > 0) {
            token.mint(msg.sender, tokenAmount);
        }
        emit DonatedERC20(msg.sender, address(stablecoin), amount, tokenAmount);
    }

    function withdrawETH(uint256 amount) external onlyOwner {
        require(amount <= address(this).balance, "Donation: insufficient balance");
        payable(treasury).transfer(amount);
        emit Withdrawn(treasury, amount);
    }

    function withdrawERC20(address tokenAddress, uint256 amount) external onlyOwner {
        IERC20 t = IERC20(tokenAddress);
        require(t.transfer(treasury, amount), "Donation: transfer failed");
        emit WithdrawnERC20(treasury, tokenAddress, amount);
    }
}
