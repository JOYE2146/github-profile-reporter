
class GitHubUserNotFoundError extends Error {
    constructor(username) {
        super(`GitHub user not found: ${username}`);
        this.name = "GitHubUserNotFoundError";
    }
}

class GitHubRateLimitError extends Error {
    constructor() {
        super("GitHub rate limit reached. Try again later.");
        this.name = "GitHubRateLimitError";
    }
}

class GitHubAPIError extends Error {
    constructor(message) {
        super(message);
        this.name = "GitHubAPIError";
    }
}

class GitHubReporter {
    constructor(username) {
        if (!username || typeof username !== "string") {
            throw new TypeError("A valid GitHub username is required.");
        }

        this.username = username.trim();
    }

    async getReport() {
        const headers = {
            "User-Agent": "GitHub-Profile-Reporter",
            "Accept": "application/vnd.github+json"
        };

        const baseURL = "https://api.github.com";

        const profileURL =
            `${baseURL}/users/${encodeURIComponent(this.username)}`;

        const repositoriesURL =
            `${baseURL}/users/${encodeURIComponent(this.username)}/repos?per_page=10&sort=updated`;

        const [profileResponse, reposResponse] = await Promise.all([
            fetch(profileURL, { headers }),
            fetch(repositoriesURL, { headers })
        ]);

        const responses = [profileResponse, reposResponse];

        const rateLimitReached = responses.some(response =>
            response.status === 429 ||
            (
                response.status === 403 &&
                response.headers.get("x-ratelimit-remaining") === "0"
            )
        );

        if (rateLimitReached) {
            throw new GitHubRateLimitError();
        }

        if (profileResponse.status === 404) {
            throw new GitHubUserNotFoundError(this.username);
        }

        if (reposResponse.status === 404) {
            throw new GitHubUserNotFoundError(this.username);
        }

        if (!profileResponse.ok || !reposResponse.ok) {
            const failedResponse = responses.find(response => !response.ok);

            throw new GitHubAPIError(
                `GitHub API request failed. HTTP status: ${failedResponse.status}`
            );
        }

        const [profile, repositories] = await Promise.all([
            profileResponse.json(),
            reposResponse.json()
        ]);

        if (!Array.isArray(repositories)) {
            throw new GitHubAPIError("Invalid repository data received.");
        }

        const repositoryList = repositories.map(repo => ({
            name: repo.name,
            language: repo.language || "No language listed",
            stars: repo.stargazers_count
        }));

        const totalStars = repositoryList.reduce(
            (total, repo) => total + repo.stars,
            0
        );

        const mostStarred = repositoryList.reduce(
            (highest, repo) =>
                repo.stars > highest.stars ? repo : highest,
            repositoryList[0] || null
        );

        const averageStars = repositoryList.length > 0
            ? totalStars / repositoryList.length
            : 0;

        return {
            username: profile.login,
            name: profile.name || profile.login,
            bio: profile.bio || "No bio provided",
            followers: profile.followers,
            publicRepos: profile.public_repos,
            repositories: repositoryList,
            repositoriesShown: repositoryList.length,
            totalStars,
            averageStars,
            mostStarredRepository: mostStarred
                ? mostStarred.name
                : "None"
        };
    }

    formatReport(report) {
        const lines = [];

        lines.push("==================================================");
        lines.push("              GITHUB PROFILE REPORTER");
        lines.push("==================================================");
        lines.push("");
        lines.push("DEVELOPER INFORMATION");
        lines.push("--------------------------------------------------");
        lines.push(`Username: ${report.username}`);
        lines.push(`Name: ${report.name}`);
        lines.push(`Bio: ${report.bio}`);
        lines.push(`Followers: ${report.followers}`);
        lines.push(`Public repositories on GitHub: ${report.publicRepos}`);
        lines.push(`Repositories shown: ${report.repositoriesShown}`);
        lines.push("");
        lines.push("RECENTLY UPDATED REPOSITORIES");
        lines.push("--------------------------------------------------");

        if (report.repositories.length === 0) {
            lines.push("No public repositories found.");
        } else {
            report.repositories.forEach((repo, index) => {
                lines.push(
                    `${index + 1}. ${repo.name} | ${repo.language} | ${repo.stars} stars`
                );
            });
        }

        lines.push("");
        lines.push("REPOSITORY STATISTICS");
        lines.push("--------------------------------------------------");
        lines.push(`Total stars in shown repositories: ${report.totalStars}`);
        lines.push(`Average stars per repository: ${report.averageStars.toFixed(2)}`);
        lines.push(`Most starred shown repository: ${report.mostStarredRepository}`);
        lines.push("");
        lines.push("==================================================");

        return lines.join("\n");
    }
}

const reporters = [
    new GitHubReporter("octocat"),
    new GitHubReporter("torvalds")
];

async function runReport(reporter) {
    console.log(`\nStarting report for ${reporter.username}...\n`);

    try {
        const report = await reporter.getReport();
        const formattedReport = reporter.formatReport(report);

        console.log(formattedReport);

    } catch (error) {
        if (error instanceof GitHubUserNotFoundError) {
            console.log(error.message);

        } else if (error instanceof GitHubRateLimitError) {
            console.log(error.message);

        } else if (error instanceof TypeError) {
            console.log("Could not reach GitHub. Check your connection.");

        } else if (error instanceof GitHubAPIError) {
            console.log(error.message);

        } else {
            console.log("An unexpected error occurred.");
        }

    } finally {
        console.log("\nReport attempt finished.");
    }
}

async function main() {
    for (const reporter of reporters) {
        await runReport(reporter);
    }
}

main().catch(() => {
    console.log("Application could not be started.");
});
