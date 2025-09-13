document.getElementById("search-btn").addEventListener("click", async () => {
    const username = document.getElementById("user-input").value;
    if (!username) {
        alert("Please enter a username!");
        return;
    }

    try {
        const myHeaders = new Headers();
        myHeaders.append("content-type", "application/json");

        const graphql = JSON.stringify({
            query: `
            query userSessionProgress($username: String!) {
                allQuestionsCount { difficulty count }
                matchedUser(username: $username) {
                    submitStats {
                        acSubmissionNum { difficulty count submissions }
                        totalSubmissionNum { difficulty count submissions }
                    }
                }
            }`,
            variables: { username }
        });

        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: graphql
        };

        // ✅ Use CORS proxy
        const response = await fetch("https://cors-anywhere.herokuapp.com/https://leetcode.com/graphql", requestOptions);
        const parsedata = await response.json();
        console.log("API Response:", parsedata);

        const stats = parsedata.data.matchedUser.submitStats.acSubmissionNum;

        // ✅ Update progress circles
        updateCircle("easy-circle", stats[1].count, parsedata.data.allQuestionsCount[1].count);
        updateCircle("medium-circle", stats[2].count, parsedata.data.allQuestionsCount[2].count);
        updateCircle("hard-circle", stats[3].count, parsedata.data.allQuestionsCount[3].count);

        // ✅ Cards data
        const cardData = [
            { label: "Overall Submissions", value: parsedata.data.matchedUser.submitStats.totalSubmissionNum[0].submissions },
            { label: "Easy Submissions", value: parsedata.data.matchedUser.submitStats.totalSubmissionNum[1].submissions },
            { label: "Medium Submissions", value: parsedata.data.matchedUser.submitStats.totalSubmissionNum[2].submissions },
            { label: "Hard Submissions", value: parsedata.data.matchedUser.submitStats.totalSubmissionNum[3].submissions },
        ];

        renderCards(cardData);

    } catch (error) {
        console.error("Error fetching data:", error);
    }
});

// ✅ Update progress circle
function updateCircle(id, solved, total) {
    const percent = Math.round((solved / total) * 100);
    const degree = (percent / 100) * 360;

    const circle = document.getElementById(id);
    circle.style.setProperty("--progress-degree", `${degree}deg`);
    circle.innerHTML = `<span>${id.split("-")[0]}<br>${solved}/${total}</span>`;
}

// ✅ Render cards
function renderCards(cardData) {
    const container = document.getElementById("card-container");
    container.innerHTML = ""; // clear old cards

    cardData.forEach(card => {
        const div = document.createElement("div");
        div.classList.add("card");
        div.innerHTML = `<h3>${card.label}</h3><p>${card.value}</p>`;
        container.appendChild(div);
    });
}

