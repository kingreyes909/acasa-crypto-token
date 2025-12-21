// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Acasa Crypto Token (ACT)
 * @dev ERC20 token used as a donation receipt. Token is non-transferable (soulbound)
 *      except for minting (from address(0)) and burning (to address(0)).
 *      Only allowed minters can mint tokens. Owner can add/remove minters.
 */
contract AcasaToken is ERC20, Ownable {
    mapping(address => bool) public minters;

    event MinterAdded(address indexed account);
    event MinterRemoved(address indexed account);

    constructor(uint256 initialSupply, address initialRecipient) ERC20("Acasa Crypto Token", "ACT") {
        if (initialSupply > 0 && initialRecipient != address(0)) {
            _mint(initialRecipient, initialSupply);
        }
        // owner is deployer
    }

    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner(), "AcasaToken: caller is not a minter");
        _;
    }

    function addMinter(address account) external onlyOwner {
        minters[account] = true;
        emit MinterAdded(account);
    }

    function removeMinter(address account) external onlyOwner {
        minters[account] = false;
        emit MinterRemoved(account);
    }

    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }

    // Make token non-transferable by blocking transfers between regular addresses.
    // Allow minting (from == address(0)) and burning (to == address(0)).
    function _beforeTokenTransfer(address from, address to, uint256 amount) internal virtual override {
        super._beforeTokenTransfer(from, to, amount);
        if (from != address(0) && to != address(0)) {
            revert("AcasaToken: non-transferable (donation receipt)");
        }
    }
}
