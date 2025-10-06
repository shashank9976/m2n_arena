// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract MediaNFT is ERC721URIStorage, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;
    
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint256 public platformFee = 250;
    uint256 public constant MAX_FEE = 1000; // 10% max
    
    // Media metadata structure
    struct MediaMetadata {
        string mediaType; // "photo" or "video"
        address creator;
        uint256 timestamp;
        string ipfsHash;
        uint256 price; // Price in wei
        bool isForSale;
        uint256 royaltyPercentage; // Royalty percentage for creator (in basis points)
    }
    
    // Social features
    struct SocialData {
        uint256 likes;
        uint256 comments;
        mapping(address => bool) likedBy;
    }
    
    mapping(uint256 => MediaMetadata) public mediaData;
    mapping(uint256 => SocialData) public socialData;
    mapping(address => uint256[]) public creatorTokens;
    mapping(address => uint256) public creatorEarnings;
    
    // Events
    event MediaMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string mediaType,
        string ipfsHash,
        uint256 price
    );
    
    event MediaPurchased(
        uint256 indexed tokenId,
        address indexed buyer,
        address indexed seller,
        uint256 price
    );
    
    event MediaLiked(uint256 indexed tokenId, address indexed user);
    event MediaUnliked(uint256 indexed tokenId, address indexed user);
    
    event PlatformFeeUpdated(uint256 newFee);
    event RoyaltyWithdrawn(address indexed creator, uint256 amount);
    
    constructor() ERC721("MediaShare", "MDSH") {}
    
    /**
     * @dev Mint a new media NFT
     */
    function mintMedia(
        address recipient,
        string memory tokenURI,
        string memory mediaType,
        string memory ipfsHash,
        uint256 price,
        uint256 royaltyPercentage
    ) public returns (uint256) {
        require(bytes(mediaType).length > 0, "Media type required");
        require(bytes(ipfsHash).length > 0, "IPFS hash required");
        require(royaltyPercentage <= 1000, "Royalty cannot exceed 10%");
        
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        _mint(recipient, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        mediaData[newTokenId] = MediaMetadata({
            mediaType: mediaType,
            creator: msg.sender,
            timestamp: block.timestamp,
            ipfsHash: ipfsHash,
            price: price,
            isForSale: price > 0,
            royaltyPercentage: royaltyPercentage
        });
        
        creatorTokens[msg.sender].push(newTokenId);
        
        emit MediaMinted(newTokenId, msg.sender, mediaType, ipfsHash, price);
        
        return newTokenId;
    }
    
    /**
     * @dev Purchase a media NFT
     */
    function purchaseMedia(uint256 tokenId) public payable nonReentrant {
        require(_exists(tokenId), "Token does not exist");
        require(mediaData[tokenId].isForSale, "Media not for sale");
        require(msg.value >= mediaData[tokenId].price, "Insufficient payment");
        
        address seller = ownerOf(tokenId);
        require(seller != msg.sender, "Cannot buy own media");
        
        uint256 price = mediaData[tokenId].price;
        uint256 platformFeeAmount = (price * platformFee) / 10000;
        uint256 royaltyAmount = (price * mediaData[tokenId].royaltyPercentage) / 10000;
        uint256 sellerAmount = price - platformFeeAmount - royaltyAmount;
        
        // Transfer ownership
        _transfer(seller, msg.sender, tokenId);
        
        // Update sale status
        mediaData[tokenId].isForSale = false;
        mediaData[tokenId].price = 0;
        
        // Distribute payments
        if (sellerAmount > 0) {
            payable(seller).transfer(sellerAmount);
        }
        
        if (royaltyAmount > 0) {
            creatorEarnings[mediaData[tokenId].creator] += royaltyAmount;
        }
        
        // Refund excess payment
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }
        
        emit MediaPurchased(tokenId, msg.sender, seller, price);
    }
    
    /**
     * @dev Set media for sale
     */
    function setForSale(uint256 tokenId, uint256 price) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        
        mediaData[tokenId].isForSale = true;
        mediaData[tokenId].price = price;
    }
    
    /**
     * @dev Remove from sale
     */
    function removeFromSale(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        
        mediaData[tokenId].isForSale = false;
        mediaData[tokenId].price = 0;
    }
    
    /**
     * @dev Like/unlike media
     */
    function toggleLike(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        
        SocialData storage social = socialData[tokenId];
        
        if (social.likedBy[msg.sender]) {
            social.likedBy[msg.sender] = false;
            social.likes--;
            emit MediaUnliked(tokenId, msg.sender);
        } else {
            social.likedBy[msg.sender] = true;
            social.likes++;
            emit MediaLiked(tokenId, msg.sender);
        }
    }
    
    /**
     * @dev Get creator's tokens
     */
    function getCreatorTokens(address creator) public view returns (uint256[] memory) {
        return creatorTokens[creator];
    }
    
    /**
     * @dev Get media metadata
     */
    function getMediaMetadata(uint256 tokenId) public view returns (MediaMetadata memory) {
        require(_exists(tokenId), "Token does not exist");
        return mediaData[tokenId];
    }
    
    /**
     * @dev Get social data
     */
    function getSocialData(uint256 tokenId) public view returns (uint256 likes, uint256 comments) {
        require(_exists(tokenId), "Token does not exist");
        SocialData storage social = socialData[tokenId];
        return (social.likes, social.comments);
    }
    
    /**
     * @dev Check if user liked a token
     */
    function hasUserLiked(uint256 tokenId, address user) public view returns (bool) {
        require(_exists(tokenId), "Token does not exist");
        return socialData[tokenId].likedBy[user];
    }
    
    /**
     * @dev Withdraw creator earnings
     */
    function withdrawEarnings() public {
        uint256 amount = creatorEarnings[msg.sender];
        require(amount > 0, "No earnings to withdraw");
        
        creatorEarnings[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
        
        emit RoyaltyWithdrawn(msg.sender, amount);
    }
    
    /**
     * @dev Update platform fee (only owner)
     */
    function updatePlatformFee(uint256 newFee) public onlyOwner {
        require(newFee <= MAX_FEE, "Fee too high");
        platformFee = newFee;
        emit PlatformFeeUpdated(newFee);
    }
    
    /**
     * @dev Withdraw platform fees (only owner)
     */
    function withdrawPlatformFees() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");
        
        payable(owner()).transfer(balance);
    }
    
    /**
     * @dev Get total supply
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }
}
