import React, { useState } from 'react';
import { 
  X, 
  Send, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  Pill, 
  Star, 
  Sparkles, 
  Clock, 
  Lock,
  MessageSquare
} from 'lucide-react';
import { ShareRequest, ChatMessage, User } from '../types';
import { soundManager } from '../utils/audio';

interface ExchangeChatModalProps {
  request: ShareRequest;
  currentUser: User;
  chatMessages: ChatMessage[];
  onSendMessage: (threadId: string, message: string, isLocation?: boolean, locName?: string) => void;
  onCompleteExchange: (requestId: string) => void;
  onClose: () => void;
}

export const ExchangeChatModal: React.FC<ExchangeChatModalProps> = ({
  request,
  currentUser,
  chatMessages,
  onSendMessage,
  onCompleteExchange,
  onClose
}) => {
  const [inputText, setInputText] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showRatingSuccess, setShowRatingSuccess] = useState(false);
  const [rating, setRating] = useState(5);

  const threadMessages = chatMessages.filter(m => m.thread_id === request.chat_thread_id);

  const safeLocations = [
    'Alta Bates Community Pharmacy Front Desk (Telegraph Ave)',
    'North Berkeley Senior Center Entrance (Hearst Ave)',
    'Shattuck Public Library Front Lobby',
    'Mercy Health Clinic Waiting Area'
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(request.chat_thread_id, inputText.trim());
    setInputText('');
    soundManager.playDigitalChime();
  };

  const handleShareLocation = (loc: string) => {
    onSendMessage(request.chat_thread_id, `Proposed safe public pickup spot: ${loc}`, true, loc);
    setShowLocationPicker(false);
    soundManager.playDigitalChime();
  };

  const handleMarkCompleted = () => {
    soundManager.playDoseSuccess();
    onCompleteExchange(request.id);
    setShowRatingSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-xl h-[85vh] shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/20">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Exchange: {request.listing.medicine_name}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                  {request.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Coordinating with {request.requester_id === currentUser.id ? request.listing.donor_name : request.requester_name}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Safety Banner */}
        <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900">
          <span className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Always meet at a well-lit public pharmacy or clinic lobby.
          </span>
          <span className="text-[10px] text-amber-700 font-bold bg-amber-200/60 px-2 py-0.5 rounded-full">
            Non-Commercial Mutual Aid
          </span>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 bg-slate-50/50">
          {threadMessages.map(msg => {
            const isMe = msg.sender_id === currentUser.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-slate-400 mb-1 px-1">{msg.sender_name} • {msg.timestamp}</span>
                
                <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed shadow-xs ${
                  isMe 
                    ? 'bg-teal-600 text-white rounded-br-none' 
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}>
                  {msg.is_location ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <MapPin className="w-4 h-4 text-amber-400" /> Suggested Safe Pickup Zone:
                      </div>
                      <p className="font-extrabold text-sm">{msg.location_name}</p>
                      <p className="text-[10px] opacity-80">Public landmark • No home addresses exchanged</p>
                    </div>
                  ) : (
                    <p>{msg.message}</p>
                  )}
                </div>
              </div>
            );
          })}

          {/* If completed */}
          {request.status === 'completed' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center my-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
              <p className="text-xs font-extrabold text-emerald-900">Exchange Completed Successfully!</p>
              <p className="text-[11px] text-emerald-700 mt-0.5">Medicine safely received in sealed condition.</p>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-bold text-slate-400 shrink-0">Quick Safety Prompts:</span>
          {[
            'Is the blister seal intact?',
            'I can meet today at 4:30 PM',
            'I will bring my doctor prescription'
          ].map(prompt => (
            <button
              key={prompt}
              type="button"
              onClick={() => setInputText(prompt)}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-medium text-slate-700 whitespace-nowrap transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Location Picker Overlay */}
        {showLocationPicker && (
          <div className="p-4 bg-slate-100 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800">Select Safe Public Meeting Point</p>
              <button onClick={() => setShowLocationPicker(false)} className="text-xs text-slate-500">Cancel</button>
            </div>
            <div className="space-y-1.5">
              {safeLocations.map(loc => (
                <button
                  key={loc}
                  onClick={() => handleShareLocation(loc)}
                  className="w-full p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left text-xs font-medium text-slate-800 flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{loc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Rating Success Modal View */}
        {showRatingSuccess && (
          <div className="p-4 bg-emerald-50 border-t border-emerald-200 text-center space-y-2">
            <p className="text-xs font-bold text-emerald-900">Thank you for rating your donor!</p>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} onClick={() => setRating(star)}>
                  <Star className={`w-5 h-5 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-emerald-700">Your feedback helps keep the MediTrack community safe & verified.</p>
          </div>
        )}

        {/* Input Bar & Actions */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
          
          <button
            type="button"
            onClick={() => setShowLocationPicker(!showLocationPicker)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-700 text-xs font-bold flex items-center gap-1"
            title="Share Public Safe Spot"
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Safe Spot</span>
          </button>

          {request.status !== 'completed' && (
            <button
              type="button"
              id="btn-mark-exchange-completed"
              onClick={handleMarkCompleted}
              className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition-colors whitespace-nowrap"
            >
              Mark Completed
            </button>
          )}

          <form onSubmit={handleSend} className="flex-1 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type message to donor..."
              className="flex-1 px-4 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};
