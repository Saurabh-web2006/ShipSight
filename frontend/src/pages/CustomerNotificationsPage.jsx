import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Bell, Send, MessageSquare, Mail, Smartphone, RefreshCw, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';

export default function CustomerNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [channelFilter, setChannelFilter] = useState('All');
  
  // Dispatch form state
  const [targetId, setTargetId] = useState('SHP-1002');
  const [channel, setChannel] = useState('SMS Alert');
  const [message, setMessage] = useState('Alert: Your shipment SHP-1002 status has been updated. Estimated delivery is on schedule.');
  const [sending, setSending] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchData = async () => {
    try {
      const [notifs, shps] = await Promise.all([
        api.getNotifications(),
        api.getShipments(),
      ]);
      setNotifications(notifs);
      setShipments(shps);
      if (shps.length > 0 && !targetId) {
        setTargetId(shps[0].id);
      }
    } catch (err) {
      console.error('Failed to load notifications data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    setActionFeedback(null);
    try {
      const res = await api.sendNotification({
        target_id: targetId,
        channel: channel,
        message: message.trim(),
      });
      setActionFeedback({
        type: 'success',
        message: `DISPATCHED: Simulated ${channel} queued for target ${targetId}!`,
      });
      setMessage('');
      await fetchData();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to send notification: ' + err.message,
      });
    } finally {
      setSending(false);
    }
  };

  const handleTemplateSelect = (templateText) => {
    setMessage(templateText.replace('{ID}', targetId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Connecting to Automated Customer Notification Queue...</p>
        </div>
      </div>
    );
  }

  // Filter notifications by channel
  let filteredNotifs = notifications;
  if (channelFilter !== 'All') {
    filteredNotifs = filteredNotifs.filter((n) => {
      if (channelFilter === 'SMS Alert') return n.message.includes('[SMS SENT]');
      if (channelFilter === 'Email Dispatch') return n.message.includes('[EMAIL SENT]');
      if (channelFilter === 'App Push') return n.message.includes('[PUSH NOTIF SENT]');
      return true;
    });
  }

  const smsCount = notifications.filter((n) => n.message.includes('[SMS SENT]') || !n.message.includes('[')).length;
  const emailCount = notifications.filter((n) => n.message.includes('[EMAIL SENT]')).length;
  const pushCount = notifications.filter((n) => n.message.includes('[PUSH NOTIF SENT]')).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-cyan-400" />
            Customer Notification Automation Engine
          </h2>
          <p className="text-xs text-slate-400">
            Simulated real-time message queue logging customer SMS alerts, email dispatches, and app push notifications
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-cyan-400" /> {notifications.length} Total Messages Logged
          </span>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all ${
          actionFeedback.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-rose-500/20 border-rose-500/40 text-rose-100'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-bold">{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Message Queue Total</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">{notifications.length}</h3>
            <p className="text-[11px] text-cyan-400 mt-0.5">Automated queue log</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Bell className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">SMS Alerts Logged</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{smsCount}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-0.5">Mobile SMS dispatch</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Smartphone className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Email Dispatches</p>
            <h3 className="text-2xl font-extrabold text-indigo-400 mt-1">{emailCount}</h3>
            <p className="text-[11px] text-indigo-400/80 mt-0.5">Customer email updates</p>
          </div>
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <Mail className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">App Push Notifs</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{pushCount}</h3>
            <p className="text-[11px] text-amber-400/80 mt-0.5">Mobile app push alerts</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Send Form (Left) & Live Message Queue Feed (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Simulate Dispatch Form */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <Send className="w-4 h-4 text-cyan-400" />
            Simulate Customer Alert Dispatch
          </h3>

          <form onSubmit={handleSendNotification} className="space-y-3 text-xs">
            {/* Target ID Select */}
            <div>
              <label className="text-slate-300 font-bold block mb-1">Target Entity (Shipment / Return):</label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
              >
                {shipments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} ({s.origin} → {s.destination})
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Channel */}
            <div>
              <label className="text-slate-300 font-bold block mb-1">Notification Channel:</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="SMS Alert">SMS Mobile Alert</option>
                <option value="Email Dispatch">Email Customer Update</option>
                <option value="App Push">Mobile App Push Notification</option>
              </select>
            </div>

            {/* Preset Templates */}
            <div>
              <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Quick Message Templates:</label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('Out for Delivery: Your package {ID} will arrive today by 4:00 PM!')}
                  className="px-2 py-1 rounded-md bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-[10px]"
                >
                  Out for Delivery
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('Weather Alert: Package {ID} has experienced weather delay. Updated ETA: Tomorrow.')}
                  className="px-2 py-1 rounded-md bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-[10px]"
                >
                  Weather Delay
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('Return Scheduled: Pickup for return {ID} is confirmed for tomorrow morning.')}
                  className="px-2 py-1 rounded-md bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-[10px]"
                >
                  Return Scheduled
                </button>
              </div>
            </div>

            {/* Message Text Area */}
            <div>
              <label className="text-slate-300 font-bold block mb-1">Message Content:</label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type customer message..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              {sending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? 'Queueing Message...' : 'Queue & Send Customer Notification'}
            </button>
          </form>
        </div>

        {/* Simulated Live Message Queue Feed (Right) */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              Simulated Message Queue Log
            </h3>
            <div className="flex gap-1.5 text-xs">
              {['All', 'SMS Alert', 'Email Dispatch', 'App Push'].map((ch) => (
                <button
                  key={ch}
                  onClick={() => setChannelFilter(ch)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    channelFilter === ch ? 'bg-cyan-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto max-h-[440px] space-y-2.5 pr-1">
            {filteredNotifs.length === 0 ? (
              <p className="text-xs text-slate-400 p-8 text-center">No notifications in queue.</p>
            ) : (
              filteredNotifs.map((n) => {
                const isSMS = n.message.includes('[SMS SENT]') || (!n.message.includes('[EMAIL') && !n.message.includes('[PUSH'));
                const isEmail = n.message.includes('[EMAIL SENT]');
                const isPush = n.message.includes('[PUSH NOTIF SENT]');

                const sentTime = new Date(n.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

                return (
                  <div key={n.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1.5 hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                          isSMS ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                          isEmail ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' :
                          'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}>
                          {isSMS ? <Smartphone className="w-3 h-3" /> : isEmail ? <Mail className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                          {isSMS ? 'SMS Alert' : isEmail ? 'Email Dispatch' : 'App Push'}
                        </span>
                        <span className="font-mono font-bold text-cyan-300 text-[11px]">{n.shipment_id_or_return_id}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500">{sentTime}</span>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed font-sans">{n.message}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
