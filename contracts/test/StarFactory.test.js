import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("StarFactory", function () {
  let factory;
  let user, user2;

  beforeEach(async function () {
    [, user, user2] = await ethers.getSigners();
    factory = await ethers.deployContract("StarFactory");
  });

  it("starts with zero stars", async function () {
    expect(await factory.totalStars()).to.equal(0n);
  });

  it("castStar mints a token and returns the tokenId", async function () {
    const tx = await factory.connect(user).castStar("SGVsbG8gV29ybGQ=");
    const receipt = await tx.wait();
    const event = receipt.logs.find(
      (l) => l.fragment?.name === "StarBorn"
    );
    expect(event).to.exist;
    expect(event.args.caster).to.equal(user.address);
    expect(event.args.tokenId).to.equal(0n);
    expect(await factory.ownerOf(0)).to.equal(user.address);
  });

  it("totalStars increments per mint", async function () {
    await factory.connect(user).castStar("SGVsbG8=");
    await factory.connect(user2).castStar("V29ybGQ=");
    expect(await factory.totalStars()).to.equal(2n);
  });

  it("getMessage returns the stored base64 string", async function () {
    const msg = "SGVsbG8gV29ybGQ=";
    await factory.connect(user).castStar(msg);
    expect(await factory.getMessage(0)).to.equal(msg);
  });

  it("tokenURI returns a data:application/json;base64, URI", async function () {
    await factory.connect(user).castStar("SGVsbG8=");
    const uri = await factory.tokenURI(0);
    expect(uri).to.match(/^data:application\/json;base64,/);
  });

  it("getMessage reverts for non-existent token", async function () {
    await expect(factory.getMessage(999)).to.be.reverted;
  });

  it("multiple users own their own tokens", async function () {
    await factory.connect(user).castStar("bXNnMQ==");
    await factory.connect(user2).castStar("bXNnMg==");
    expect(await factory.ownerOf(0)).to.equal(user.address);
    expect(await factory.ownerOf(1)).to.equal(user2.address);
  });
});
