const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Voting Contract", function () {
    let voting;
    let admin;
    let voter1;
    let voter2;

    beforeEach(async function () {
        [admin, voter1, voter2] = await ethers.getSigners();
        const Voting = await ethers.getContractFactory("Voting");
        voting = await Voting.deploy();
        await voting.waitForDeployment();
    });

    it("Should set the right admin", async function () {
        expect(await voting.admin()).to.equal(admin.address);
    });

    it("Should allow admin to add candidates", async function () {
        await voting.addCandidate("Alice");
        await voting.addCandidate("Bob");

        const count = await voting.candidatesCount();
        expect(count).to.equal(2);

        const candidate1 = await voting.candidates(1);
        expect(candidate1.name).to.equal("Alice");
        expect(candidate1.voteCount).to.equal(0);
    });

    it("Should allow a user to vote and prevent double voting", async function () {
        await voting.addCandidate("Alice");

        // Voter 1 votes for Alice
        await voting.connect(voter1).vote(1);
        const candidate1 = await voting.candidates(1);
        expect(candidate1.voteCount).to.equal(1);
        expect(await voting.voters(voter1.address)).to.equal(true);

        // Voter 1 tries to vote again
        await expect(voting.connect(voter1).vote(1)).to.be.revertedWith("You have already voted");
    });

    it("Should prevent voting for non-existent candidate", async function () {
        await voting.addCandidate("Alice");
        await expect(voting.connect(voter1).vote(2)).to.be.revertedWith("Invalid candidate");
    });

    it("Should return all candidates correctly", async function () {
        await voting.addCandidate("Alice");
        await voting.addCandidate("Bob");

        const all = await voting.getAllCandidates();
        expect(all.length).to.equal(2);
        expect(all[0].name).to.equal("Alice");
        expect(all[1].name).to.equal("Bob");
    });
});
