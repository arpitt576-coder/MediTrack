import React, { useState } from 'react';
import { 
  Share2, 
  Search, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare, 
  Sparkles, 
  Heart, 
  Map as MapIcon, 
  List, 
  Info,
  Filter,
  User as UserIcon,
  Check,
  X
} from 'lucide-react';
import { ShareListing, ShareRequest, User, Medicine, UserRole } from '../types';

interface CommunitySharingHubProps {
  user: User;
  shareListings: ShareListing[];
  shareRequests: ShareRequest[];
  medicines: Medicine[];
  onStartDonation: () => void;
  onRequestMedicine: (listing: ShareListing, reason: string) => void;
  onOpenChat: (request: ShareRequest) => void;
  onApproveListing?: (listingId: string) => void;
  onRejectListing?: (listingId: string, reason: string) => void;
}

export const CommunitySharingHub: React.FC<CommunitySharingHubProps> = ({
  user,
  shareListings,
  shareRequests,
  medicines,
  onStartDonation,
  onRequestMedicine,
  onOpenChat,
  onApproveListing,
  onRejectListing
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'my_listings' | 'my_requests' | 'admin_queue'>('browse');
  const [viewMode, setViewMode] = useState<'cards' | 'map'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxDistance, setMaxDistance] = useState<number>(10);
  const [selectedExpiryMinDays, setSelectedExpiryMinDays] = useState<number>(30);
  
  // Request Medicine Modal
  const [requestTargetListing, setRequestTargetListing] = useState<ShareListing | null>(null);
  const [requestReason, setRequestReason] = useState('');
  const [hasPrescription, setHasPrescription] = useState(true);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  // Filter approved listings for public browse
  const approvedListings = shareListings.filter(l => l.status === 'approved');
  const myListings = shareListings.filter(l => l.donor_id === user.id);
  const pendingQueue = shareListings.filter(l => l.status === 'pending_review');

  const filteredBrowse = approvedListings.filter(item => {
    const matchesSearch = 
      item.medicine_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.city_area.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDistance = item.distance_km <= maxDistance;
    return matchesSearch && matchesDistance;
  });

  const handleConfirmRequest = () => {
    if (!requestTargetListing || !disclaimerAccepted) return;
    onRequestMedicine(requestTargetListing, requestReason.trim() || 'Prescribed for personal medical adherence.');
    setRequestTargetListing(null);
    setRequestReason('');
    setDisclaimerAccepted(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 space-y-6">
      
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-600/40">
              Verified Mutual Aid
            </span>
            <span className="text-xs text-teal-200">Zero Commercial Markup</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Community Medicine Sharing Hub
          </h1>
          <p className="text-emerald-100/80 text-xs sm:text-sm mt-1 max-w-xl">
            Safely redistribute sealed, unexpired medicines within your neighborhood. Every listing is reviewed by a pharmacist moderator before going live.
          </p>
        </div>

        <button
          id="btn-donate-medicine-hub"
          onClick={onStartDonation}
          className="relative z-10 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2 self-start md:self-auto transition-all active:scale-98"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Donate a Medicine Strip</span>
        </button>
      </div>

      {/* Mandatory Regulatory & Legal Disclaimer Banner */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Important Safety Notice: </span>
          MediTrack facilitates non-commercial community connection only. Always inspect medicine blister packaging for intact factory seals, verify expiration dates, and consult your pharmacist or doctor before taking shared medications.
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
        <div className="flex items-center gap-2">
          <button
            id="tab-share-browse"
            onClick={() => setActiveTab('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'browse' 
                ? 'bg-teal-600 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Browse Nearby ({approvedListings.length})</span>
          </button>

          <button
            id="tab-share-my-listings"
            onClick={() => setActiveTab('my_listings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'my_listings' 
                ? 'bg-teal-600 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>My Listings ({myListings.length})</span>
          </button>

          <button
            id="tab-share-my-requests"
            onClick={() => setActiveTab('my_requests')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'my_requests' 
                ? 'bg-teal-600 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>My Requests ({shareRequests.length})</span>
          </button>

          {/* Admin Queue Tab */}
          <button
            id="tab-share-admin-queue"
            onClick={() => setActiveTab('admin_queue')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'admin_queue' 
                ? 'bg-purple-600 text-white shadow-xs' 
                : 'text-purple-700 hover:bg-purple-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Moderator Review Queue ({pendingQueue.length})</span>
          </button>
        </div>

        {activeTab === 'browse' && (
          <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                viewMode === 'cards' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Cards
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                viewMode === 'map' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map View
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: BROWSE NEARBY MEDICINES */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          
          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicine name, neighborhood..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Distance: Within {maxDistance} km
              </label>
              <input
                type="range"
                min={1}
                max={25}
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">Verified Sealed Packs Only</p>
                <p className="text-[11px] text-emerald-600 font-semibold">✓ Pharmacist Checked</p>
              </div>
              <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                {filteredBrowse.length} available
              </span>
            </div>
          </div>

          {/* Interactive Map View */}
          {viewMode === 'map' && (
            <div className="relative w-full h-80 bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-inner flex items-center justify-center p-4">
              {/* Simulated Map Background Graphic */}
              <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-70" />
              
              {/* Map Pins for Listings */}
              {filteredBrowse.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => setRequestTargetListing(item)}
                  className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group"
                  style={{
                    left: `${25 + (idx * 28) % 60}%`,
                    top: `${30 + (idx * 22) % 55}%`
                  }}
                >
                  <div className="flex flex-col items-center">
                    <div className="px-2.5 py-1 bg-white rounded-xl shadow-lg border border-teal-500 text-[11px] font-bold text-slate-900 group-hover:scale-110 transition-transform flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      {item.medicine_name.split(' ')[0]} ({item.distance_km}km)
                    </div>
                    <div className="w-3 h-3 bg-teal-600 rotate-45 -mt-1.5 shadow-md" />
                  </div>
                </div>
              ))}

              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs p-3 rounded-2xl border border-slate-200 text-xs shadow-md">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-600" /> Neighborhood Radius: {maxDistance} km
                </p>
                <p className="text-[11px] text-slate-500">Showing verified community donors near you</p>
              </div>
            </div>
          )}

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBrowse.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Photo & Verified Badge */}
                  <div className="relative w-full h-36 rounded-2xl overflow-hidden mb-4 bg-slate-100 border border-slate-100">
                    <img
                      src={item.photo_url}
                      alt={item.medicine_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-emerald-800 text-[10px] font-extrabold shadow-sm border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Moderator Verified</span>
                    </div>

                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-slate-900/80 text-white text-[10px] font-bold">
                      {item.distance_km} km away
                    </div>
                  </div>

                  {/* Medicine Details */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                        {item.medicine_name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">{item.generic_name}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {item.dosage}
                    </span>
                  </div>

                  {/* Quantity & Expiry */}
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs mb-3">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Available:</span>
                      <span className="font-bold text-slate-900">{item.quantity_available} {item.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Expires:</span>
                      <span className="font-bold text-emerald-700">{item.expiry_date}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Batch Lot:</span>
                      <span className="font-mono text-slate-600">{item.batch_no}</span>
                    </div>
                  </div>

                  {/* Donor Info */}
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-[10px]">
                        {item.donor_anonymous ? 'A' : item.donor_name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-700">
                        {item.donor_anonymous ? 'Anonymous Neighbor' : item.donor_name}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">{item.city_area}</span>
                  </div>
                </div>

                {/* Request Button */}
                <button
                  id={`btn-request-listing-${item.id}`}
                  onClick={() => setRequestTargetListing(item)}
                  className="w-full mt-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all hover:scale-101 active:scale-98"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Request Medicine</span>
                </button>
              </div>
            ))}
          </div>

          {filteredBrowse.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
              <p className="text-sm font-bold text-slate-700">No active listings in this radius</p>
              <p className="text-xs text-slate-400 mt-1">Try expanding the distance slider or search term.</p>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: MY LISTINGS */}
      {activeTab === 'my_listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Medicines You Offered to Share</h2>
            <button
              onClick={onStartDonation}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> + New Listing
            </button>
          </div>

          <div className="space-y-3">
            {myListings.map(item => (
              <div
                key={item.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={item.photo_url}
                    alt={item.medicine_name}
                    className="w-16 h-16 object-cover rounded-xl border border-slate-100 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{item.medicine_name}</h3>
                      <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                        item.status === 'approved' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : item.status === 'pending_review' 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-slate-100 text-slate-700'
                      }`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.dosage} • {item.quantity_available} {item.unit} • Expires: {item.expiry_date}
                    </p>

                    {item.status === 'pending_review' && (
                      <p className="text-[11px] text-amber-700 font-medium mt-1">
                        ⏳ Under Pharmacist safety review. Expected within 2 hours.
                      </p>
                    )}
                    {item.moderator_note && (
                      <p className="text-[11px] text-slate-500 italic mt-0.5">
                        Moderator: "{item.moderator_note}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="text-xs text-slate-400 font-medium">Listed {item.created_at}</span>
                </div>
              </div>
            ))}

            {myListings.length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
                <Share2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">You haven't listed any surplus medicines yet</p>
                <p className="text-xs text-slate-400 mt-1 mb-3">Help a neighbor in need by donating sealed, unexpired blister packs.</p>
                <button
                  onClick={onStartDonation}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Donate from Cabinet
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MY REQUESTS */}
      {activeTab === 'my_requests' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Medicines You Have Requested</h2>

          <div className="space-y-3">
            {shareRequests.map(req => (
              <div
                key={req.id}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-lg shrink-0">
                    <Heart className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{req.listing.medicine_name}</h3>
                      <span className="text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5">
                      Donor: <strong className="text-slate-700">{req.listing.donor_name}</strong> • Location: {req.listing.city_area}
                    </p>

                    <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      Reason: "{req.reason}"
                    </p>

                    {req.pickup_spot && (
                      <p className="text-xs font-bold text-emerald-800 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> Pickup Point: {req.pickup_spot}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    id={`btn-open-chat-${req.id}`}
                    onClick={() => onOpenChat(req)}
                    className="px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-600/20 flex items-center gap-1.5 transition-all"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Open Safe Chat</span>
                  </button>
                </div>
              </div>
            ))}

            {shareRequests.length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
                <Heart className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No active medicine requests</p>
                <p className="text-xs text-slate-400 mt-1">Browse nearby medicines to request needed prescriptions.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ADMIN / MODERATOR SAFETY QUEUE */}
      {activeTab === 'admin_queue' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between text-purple-900 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-700" />
              <div>
                <p className="font-bold">Pharmacist Moderator Safety Review Queue</p>
                <p className="text-purple-700">Verify blister packaging integrity, lot expiration & blocklist restrictions.</p>
              </div>
            </div>
            <span className="font-extrabold text-xs bg-purple-200 text-purple-900 px-3 py-1 rounded-full">
              {pendingQueue.length} Pending
            </span>
          </div>

          <div className="space-y-4">
            {pendingQueue.map(item => (
              <div
                key={item.id}
                className="bg-white p-6 rounded-3xl border-2 border-purple-200 shadow-md space-y-4"
              >
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <img
                    src={item.photo_url}
                    alt={item.medicine_name}
                    className="w-full md:w-56 h-36 object-cover rounded-2xl border border-slate-200"
                  />
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-slate-900">{item.medicine_name} ({item.dosage})</h3>
                      <span className="font-mono text-purple-800 bg-purple-100 px-2 py-0.5 rounded-md font-bold">
                        Batch: {item.batch_no}
                      </span>
                    </div>

                    <p className="text-slate-600">
                      Donor: <strong>{item.donor_name}</strong> • Quantity: {item.quantity_available} {item.unit}
                    </p>

                    <p className="font-bold text-slate-800">
                      Manufacturer Expiration Date: <span className="text-emerald-700">{item.expiry_date}</span>
                    </p>

                    {/* Checklist verification audits */}
                    <div className="grid grid-cols-2 gap-2 pt-2 bg-slate-50 p-3 rounded-xl">
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        ✓ Unopened & Sealed
                      </span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        ✓ Expiry Visible
                      </span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        ✓ Proper Ambient Storage
                      </span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        ✓ Not in Blocklist
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onRejectListing && onRejectListing(item.id, 'Photo unclear or packaging unverified')}
                    className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <X className="w-4 h-4" /> Reject Listing
                  </button>

                  <button
                    onClick={() => onApproveListing && onApproveListing(item.id)}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-md shadow-emerald-600/20"
                  >
                    <Check className="w-4 h-4 stroke-[3]" /> Approve & Publish Live
                  </button>
                </div>
              </div>
            ))}

            {pendingQueue.length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-800">Moderator queue is all caught up!</p>
                <p className="text-xs text-slate-400 mt-1">All submitted community medicine donations have been verified.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REQUEST MEDICINE MODAL */}
      {requestTargetListing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
            
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Request Medicine</h3>
                  <p className="text-xs text-slate-500">{requestTargetListing.medicine_name} ({requestTargetListing.dosage})</p>
                </div>
              </div>
              <button onClick={() => setRequestTargetListing(null)} className="p-2 text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
              
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p className="font-bold text-slate-800">Donor: {requestTargetListing.donor_name} ({requestTargetListing.distance_km} km away)</p>
                <p className="text-slate-600">Available: {requestTargetListing.quantity_available} {requestTargetListing.unit}</p>
                <p className="text-emerald-700 font-semibold">Expiry Date: {requestTargetListing.expiry_date}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Request / Note to Donor
                </label>
                <textarea
                  rows={2}
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  placeholder="e.g. My prescription is delayed at the pharmacy; needed for ongoing treatment."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPrescription}
                  onChange={(e) => setHasPrescription(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs text-slate-700 font-medium">
                  I hold a valid physician prescription for this medication and will show it at pickup if asked.
                </span>
              </label>

              {/* Mandatory Disclaimer Check */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disclaimerAccepted}
                  onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                  className="w-5 h-5 accent-emerald-600 rounded mt-0.5"
                />
                <span className="text-xs text-slate-800 font-bold leading-tight">
                  I understand MediTrack facilitates community mutual connection only. I will verify condition before use and accept responsibility.
                </span>
              </label>

            </div>

            <div className="p-4 border-t border-slate-200 flex items-center justify-end gap-3 bg-slate-50">
              <button
                onClick={() => setRequestTargetListing(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-submit-request"
                disabled={!disclaimerAccepted}
                onClick={handleConfirmRequest}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl shadow-md shadow-emerald-600/20"
              >
                Submit Request & Start Chat
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
