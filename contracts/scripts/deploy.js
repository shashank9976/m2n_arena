const hre = require("hardhat");

async function main() {
  console.log("Deploying MediaNFT contract...");

  const MediaNFT = await hre.ethers.getContractFactory("MediaNFT");
  const mediaNFT = await MediaNFT.deploy();

  await mediaNFT.deployed();

  const contractAddress = mediaNFT.address;
  console.log("MediaNFT deployed to:", contractAddress);

  // Verify contract on Etherscan (optional)
  if (hre.network.name === "sepolia" || hre.network.name === "polygon") {
    console.log("Waiting for block confirmations...");
    await mediaNFT.deployTransaction.wait(6);
    
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log(`Contract verified on ${hre.network.name === "sepolia" ? "Etherscan" : "PolygonScan"}`);
    } catch (error) {
      console.log("Verification failed:", error.message);
    }
  }

  console.log("Deployment completed!");
  console.log("Contract Address:", contractAddress);
  console.log("Network:", hre.network.name);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
