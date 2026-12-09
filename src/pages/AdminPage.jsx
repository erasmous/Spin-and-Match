
import { useEffect, useState } from "react";
import { getAdminResults } from "../services/api";

export default function AdminPage() {
    const [password, setPassword] = useState("");
    const [authenticated, setAuthenticated] = useState(false);
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function refresh() {
        try {
            const result = await getAdminResults(password);
            setData(result);
            setError("");
        } catch (err) {
            setError(err.message);
            setAuthenticated(false);
        }
    }

    async function login(e) {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await getAdminResults(password);
            setData(result);
            setError("");
            setAuthenticated(true);
        } catch (err) {
            setError(err.message);
            setAuthenticated(false);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!authenticated) return;

        const timer = setInterval(refresh, 10000);

        return () => clearInterval(timer);
    }, [authenticated, password]);

    if (!authenticated) {
        return (
            <main className="center-screen">
                <form className="admin-login" onSubmit={login}>
                    <h1>Admin Dashboard</h1>

                    <input
                        type="password"
                        placeholder="Admin password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button disabled={loading}>
                        {loading ? "VERIFYING..." : "LOGIN"}
                    </button>

                    {error && <p className="error">{error}</p>}
                </form>
            </main>
        );
    }

    return (
        <main className="admin-page">
            <header>
                <h1>Spin & Match Admin</h1>
                <p>Live event monitoring</p>
            </header>

            {data && (
                <>
                    <section className="stats-grid">
                        <div className="stat-card">
                            <span>Total Participants</span>
                            <h2>{data.totalParticipants}</h2>
                        </div>

                        <div className="stat-card">
                            <span>Completed Spins</span>
                            <h2>{data.completed}</h2>
                        </div>

                        <div className="stat-card">
                            <span>Remaining</span>
                            <h2>{data.pending}</h2>
                        </div>
                    </section>

                    <section className="results-section">
                        <div className="results-header">
                            <h2>Spin Results</h2>
                            <button onClick={refresh}>Refresh</button>
                        </div>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Spinner</th>
                                        <th>Drawn Partner</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.results.map((item, index) => (
                                        <tr key={index}>
                                            <td>
                                                {new Date(item.timestamp).toLocaleString()}
                                            </td>
                                            <td>{item.spinner}</td>
                                            <td>{item.partner}</td>
                                        </tr>
                                    ))}

                                    {data.results.length === 0 && (
                                        <tr>
                                            <td colSpan="3">No spins recorded yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}
