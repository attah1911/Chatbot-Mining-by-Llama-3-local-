import React, { useState, useEffect } from 'react';
import Navbar from '../components/Layout/Navbar';
import StatCard from '../components/Dashboard/StatCard';
import Analytics from '../components/Dashboard/Analytics';
import MiningStats from '../components/Dashboard/MiningStats';
import { analyticsAPI } from '../services/api';
import { MessageSquare, TrendingUp, Activity, Loader2 } from 'lucide-react';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getDashboardStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Overview of your mining operations and chat activity</p>
          </div>

          {/* Stats Cards */}
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                title="Total Conversations"
                value={stats.totalConversations}
                icon={MessageSquare}
                color="blue"
                subtitle="All time"
              />
              <StatCard
                title="Total Messages"
                value={stats.totalMessages}
                icon={Activity}
                color="green"
                subtitle="All conversations"
              />
              <StatCard
                title="Messages Today"
                value={stats.messagesToday}
                icon={TrendingUp}
                color="purple"
                subtitle="Last 24 hours"
              />
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'overview'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('mining')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'mining'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Mining Data
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'analytics'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Analytics
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div>
            {activeTab === 'overview' && stats && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                {stats.recentMessages && stats.recentMessages.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentMessages.map((msg) => (
                      <div key={msg.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 font-medium">
                              {msg.conversation.title}
                            </p>
                            <p className="text-sm text-gray-800 mt-1 line-clamp-2">
                              {msg.content}
                            </p>
                          </div>
                          <span className="text-xs text-gray-400 ml-4">
                            {new Date(msg.created_at).toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No recent activity</p>
                )}
              </div>
            )}

            {activeTab === 'mining' && <MiningStats />}
            {activeTab === 'analytics' && <Analytics />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

