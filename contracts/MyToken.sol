// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {
    event ApprovalLog(address indexed owner, address indexed spender, uint256 value);
    event TransferLog(address indexed from, address indexed to, uint256 value);
    constructor(uint256 initialSupply) ERC20("MyToken", "MTK") {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    function approveSpender(address spender, uint256 amount) public returns (bool) {
        _approve(msg.sender, spender, amount);
        emit ApprovalLog(msg.sender, spender, amount);
        return true;
    }

    function transferFromSpender(address from, address to, uint256 amount) public returns (bool) {
        _transfer(from, to, amount);
        emit TransferLog(from, to, amount);
        return true;
    }
}
