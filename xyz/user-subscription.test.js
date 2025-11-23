const {getUserSubscription} = require("./user-subscription.js");

async function testFetchUserSubscription() {
    const userSubscription = await getUserSubscription('61332e7ee0f5e723bb6dc084');
    console.log(userSubscription);
}

testFetchUserSubscription()