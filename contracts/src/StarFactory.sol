// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

contract StarFactory is ERC721 {
    uint256 private _nextTokenId;
    mapping(uint256 => string) private _messages; // tokenId => base64 payload

    event StarBorn(address indexed caster, uint256 indexed tokenId);

    constructor() ERC721("StarFactory", "STAR") {}

    function castStar(string calldata _base64Message) external returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);
        _messages[tokenId] = _base64Message;
        emit StarBorn(msg.sender, tokenId);
        return tokenId;
    }

    function getMessage(uint256 tokenId) external view returns (string memory) {
        _requireOwned(tokenId);
        return _messages[tokenId];
    }

    function totalStars() external view returns (uint256) {
        return _nextTokenId;
    }

    // On-chain tokenURI — returns base64-encoded JSON with the message embedded
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        string memory json = Base64.encode(bytes(string.concat(
            '{"name":"Star #', Strings.toString(tokenId),
            '","description":"A message cast to the stars.","message":"',
            _messages[tokenId], '"}'
        )));
        return string.concat("data:application/json;base64,", json);
    }
}
