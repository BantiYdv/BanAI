import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { LogOut, Activity, Send, CheckCircle, Clock, XCircle, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [inputText, setInputText] = useState('');
    const [operation, setOperation] = useState('uppercase');
    const [loading, setLoading] = useState(false);

    const fetchTasks = async () => {
        try {
            const { data } = await api.get('/tasks');
            setTasks(data);
        } catch (err) {
            console.error('Failed to fetch tasks', err);
        }
    };

    useEffect(() => {
        fetchTasks();
        const interval = setInterval(fetchTasks, 3000); // Poll every 3 seconds
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/tasks', { title, inputText, operation });
            setTitle('');
            setInputText('');
            setOperation('uppercase');
            fetchTasks();
        } catch (err) {
            console.error('Failed to create task', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <Clock className="w-5 h-5 text-warning" />;
            case 'running': return <RefreshCw className="w-5 h-5 text-primary animate-spin" />;
            case 'success': return <CheckCircle className="w-5 h-5 text-success" />;
            case 'failed': return <XCircle className="w-5 h-5 text-danger" />;
            default: return null;
        }
    };

    const getStatusBadge = (status) => {
        const baseClasses = "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-2";
        switch (status) {
            case 'pending': return <span className={clsx(baseClasses, "bg-warning/10 text-warning border border-warning/20")}>{getStatusIcon(status)} Pending</span>;
            case 'running': return <span className={clsx(baseClasses, "bg-primary/10 text-primary border border-primary/20")}>{getStatusIcon(status)} Running</span>;
            case 'success': return <span className={clsx(baseClasses, "bg-success/10 text-success border border-success/20")}>{getStatusIcon(status)} Success</span>;
            case 'failed': return <span className={clsx(baseClasses, "bg-danger/10 text-danger border border-danger/20")}>{getStatusIcon(status)} Failed</span>;
            default: return null;
        }
    };

    return (
        <div className="min-h-screen bg-background relative selection:bg-primary/30">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>

            <nav className="border-b border-surfaceHighlight bg-surface/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-3">
                            <Activity className="text-primary w-6 h-6" />
                            <span className="text-xl font-bold bg-gradient-to-r from-primary to-primaryHover bg-clip-text text-transparent">BanAI Dashboard</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-textMuted text-sm font-medium">{user?.email}</span>
                            <button onClick={logout} className="p-2 text-textMuted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors" title="Logout">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">

                {/* Create Task Form */}
                <section className="lg:w-1/3">
                    <div className="card p-6 sticky top-24">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Send className="w-5 h-5 text-primary" />
                            New Task
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-textMuted mb-2">Title</label>
                                <input
                                    type="text"
                                    placeholder="Task title"
                                    className="input-field"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-textMuted mb-2">Input Text</label>
                                <textarea
                                    placeholder="Enter text to process..."
                                    className="input-field min-h-[120px] resize-y"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-textMuted mb-2">Operation</label>
                                <select
                                    className="input-field appearance-none cursor-pointer"
                                    value={operation}
                                    onChange={(e) => setOperation(e.target.value)}
                                >
                                    <option value="uppercase">Uppercase</option>
                                    <option value="lowercase">Lowercase</option>
                                    <option value="reverse string">Reverse String</option>
                                    <option value="word count">Word Count</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="btn-primary w-full flex items-center justify-center gap-2"
                                disabled={loading}
                            >
                                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                {loading ? 'Submitting...' : 'Submit Task'}
                            </button>
                        </form>
                    </div>
                </section>

                {/* Task List */}
                <section className="lg:w-2/3">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary" />
                        Task History
                    </h2>
                    {tasks.length === 0 ? (
                        <div className="card p-12 flex flex-col items-center justify-center text-textMuted border-dashed">
                            <Activity className="w-12 h-12 mb-4 opacity-50" />
                            <p>No tasks submitted yet. Create one to get started!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tasks.map((task) => (
                                <div key={task._id} className="card p-5 animate-slide-up group hover:border-primary/50 transition-colors">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                        <div>
                                            <h3 className="font-semibold text-lg">{task.title}</h3>
                                            <p className="text-sm text-textMuted mt-1">
                                                Operation: <span className="text-primary font-mono bg-primary/10 px-2 py-0.5 rounded">{task.operation}</span>
                                            </p>
                                        </div>
                                        {getStatusBadge(task.status)}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <div className="bg-[#0d1117] p-3 rounded-lg border border-surfaceHighlight">
                                            <p className="text-xs text-textMuted mb-2 uppercase font-semibold">Input</p>
                                            <p className="font-mono text-sm break-words">{task.inputText}</p>
                                        </div>
                                        <div className="bg-[#0d1117] p-3 rounded-lg border border-surfaceHighlight">
                                            <p className="text-xs text-textMuted mb-2 uppercase font-semibold">Result</p>
                                            {task.status === 'success' ? (
                                                <p className="font-mono text-sm text-success break-words">{String(task.result)}</p>
                                            ) : task.status === 'failed' ? (
                                                <p className="font-mono text-sm text-danger break-words">Processing failed</p>
                                            ) : (
                                                <p className="font-mono text-sm text-warning italic break-words flex items-center gap-2">
                                                    <RefreshCw className="w-4 h-4 animate-spin" /> Waiting for result...
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {task.logs && task.logs.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-surfaceHighlight">
                                            <details className="text-sm cursor-pointer group-details">
                                                <summary className="text-textMuted hover:text-text transition-colors">View Logs</summary>
                                                <div className="mt-2 bg-[#0d1117] border border-surfaceHighlight p-3 rounded-lg font-mono text-xs text-textMuted space-y-1">
                                                    {task.logs.map((log, idx) => (
                                                        <div key={idx}>{'>'} {log}</div>
                                                    ))}
                                                </div>
                                            </details>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
