import React, { useState } from 'react';
import { 
  Pill, 
  Search, 
  Filter, 
  Plus, 
  AlertTriangle, 
  Clock, 
  Calendar, 
  Share2, 
  Edit, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  ShieldCheck,
  Bell
} from 'lucide-react';
import { Medicine, DoseLog, User } from '../types';

interface MedicineCabinetProps {
  user: User;
  medicines: Medicine[];
  doseLogs: DoseLog[];
  onAddMedicine: () => void;
  onEditMedicine: (med: Medicine) => void;
  onDeleteMedicine: (id: string) => void;
  onRefillMedicine: (id: string, qty: number) => void;
  onStartShareDonation: (med: Medicine) => void;
  onOpenReminderSettings: (med: Medicine) => void;
}

export const MedicineCabinet: React.FC<MedicineCabinetProps> = ({
  medicines,
  doseLogs,
  onAddMedicine,
  onEditMedicine,
  onDeleteMedicine,
  onRefillMedicine,
  onStartShareDonation,
  onOpenReminderSettings
}) => {
  const [filterType, setFilterType] = useState<'all' | 'low_stock' | 'expiring' | 'active'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [refillAmount, setRefillAmount] = useState<number>(30);
  const [showRefillDialog, setShowRefillDialog] = useState(false);

  // Filter logic
  const now = new Date('2026-08-18');

  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = 
      med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    const exp = new Date(med.expiry_date);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const isExpiringSoon = diffDays >= 0 && diffDays <= 30;
    const isLowStock = med.stock_qty <= med.low_stock_threshold;

    if (filterType === 'low_stock') return isLowStock;
    if (filterType === 'expiring') return isExpiringSoon;
    if (filterType === 'active') return med.stock_qty > 0 && !isExpiringSoon;
    return true;
  });

  // Calculate stock status
  const getStockStatus = (med: Medicine) => {
    if (med.stock_qty === 0) return { label: 'Out of Stock', color: 'bg-rose-500', text: 'text-rose-700 bg-rose-50 border-rose-200' };
    if (med.stock_qty <= med.low_stock_threshold) return { label: 'Low Stock', color: 'bg-amber-500', text: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Sufficient', color: 'bg-emerald-500', text: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  const getDaysUntilExpiry = (expiryStr: string) => {
    const exp = new Date(expiryStr);
    return Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Medicine Cabinet</h1>
            <span className="text-xs font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full">
              {medicines.length} Tracked
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor inventory levels, dose histories, and batch expirations
          </p>
        </div>

        <button
          id="btn-cabinet-add-med"
          onClick={onAddMedicine}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Medicine</span>
        </button>
      </div>

      {/* Search & Filter Pills */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search medicine by brand, chemical name or ailment..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 outline-none shadow-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'All Items' },
              { id: 'active', label: 'Active / Good' },
              { id: 'low_stock', label: 'Low Stock' },
              { id: 'expiring', label: 'Expiring Soon (<30d)' }
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === tab.id
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Medicine Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMedicines.map(med => {
          const status = getStockStatus(med);
          const daysToExpiry = getDaysUntilExpiry(med.expiry_date);
          const isExpiring = daysToExpiry <= 30;
          const percentageStock = Math.min(100, Math.round((med.stock_qty / (med.low_stock_threshold * 4)) * 100));

          return (
            <div
              key={med.id}
              onClick={() => setSelectedMedicine(med)}
              className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-md hover:border-teal-300 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                {/* Top Row: Icon & Status Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xl border border-teal-100 group-hover:bg-teal-600 group-hover:text-white transition-colors shrink-0">
                      <Pill className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors leading-tight">
                        {med.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">{med.generic_name}</p>
                    </div>
                  </div>

                  <span className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full border ${status.text}`}>
                    {status.label}
                  </span>
                </div>

                {/* Dosage & Frequency tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                    {med.dosage}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs capitalize font-medium">
                    {med.formulation}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-xs font-medium">
                    {med.times.length}x daily ({med.times.join(', ')})
                  </span>
                </div>

                {/* Stock Progress Bar */}
                <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Remaining Stock:</span>
                    <span className="font-extrabold text-slate-900">
                      {med.stock_qty} {med.stock_unit}
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${status.color} transition-all duration-500`}
                      style={{ width: `${percentageStock}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400">Low threshold: ≤ {med.low_stock_threshold}</span>
                    <span className={`font-semibold ${isExpiring ? 'text-rose-600' : 'text-slate-500'}`}>
                      Exp: {med.expiry_date}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-teal-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  View History & Doses <ChevronRight className="w-3.5 h-3.5" />
                </span>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => {
                      setSelectedMedicine(med);
                      setShowRefillDialog(true);
                    }}
                    title="Quick Refill"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEditMedicine(med)}
                    title="Edit Medicine"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredMedicines.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Pill className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No medicines found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search filters or click the button below to add your first medicine strip.
          </p>
          <button
            onClick={onAddMedicine}
            className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl"
          >
            Add Medicine
          </button>
        </div>
      )}

      {/* Detailed Medicine Modal / Drawer */}
      {selectedMedicine && !showRefillDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-slate-100 flex flex-col overflow-hidden my-auto">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-start justify-between bg-slate-50">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center text-2xl shadow-md shadow-teal-600/20 shrink-0">
                  <Pill className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-extrabold text-slate-900">{selectedMedicine.name}</h2>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                      {selectedMedicine.dosage}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedMedicine.generic_name} • Category: {selectedMedicine.category}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedMedicine(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Formulation</p>
                  <p className="text-xs font-bold text-slate-900 capitalize mt-0.5">{selectedMedicine.formulation}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Frequency</p>
                  <p className="text-xs font-bold text-slate-900 capitalize mt-0.5">{selectedMedicine.frequency.replace('_', ' ')}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Food Relation</p>
                  <p className="text-xs font-bold text-slate-900 capitalize mt-0.5">{selectedMedicine.food_timing.replace('_', ' ')}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Expiry Date</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{selectedMedicine.expiry_date}</p>
                </div>
              </div>

              {/* Stock Management Card with Direct Refill / Donate Triggers */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-teal-900">Current Stock Inventory</p>
                  <p className="text-2xl font-extrabold text-teal-950 mt-0.5">
                    {selectedMedicine.stock_qty} <span className="text-sm font-semibold text-teal-700">{selectedMedicine.stock_unit}</span>
                  </p>
                  <p className="text-[11px] text-teal-700 mt-0.5">Low-stock warning threshold: ≤ {selectedMedicine.low_stock_threshold} units</p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    id="btn-drawer-refill"
                    onClick={() => setShowRefillDialog(true)}
                    className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refill Stock
                  </button>

                  <button
                    id="btn-drawer-donate"
                    onClick={() => {
                      onStartShareDonation(selectedMedicine);
                      setSelectedMedicine(null);
                    }}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-emerald-600" /> Share Surplus
                  </button>
                </div>
              </div>

              {/* Prescription & Doctor Details */}
              {selectedMedicine.prescribing_doctor && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold text-slate-800">Prescribing Physician</p>
                  <p className="text-xs text-slate-600 mt-0.5">{selectedMedicine.prescribing_doctor}</p>
                  {selectedMedicine.instructions && (
                    <p className="text-xs text-slate-500 italic mt-1.5">Note: "{selectedMedicine.instructions}"</p>
                  )}
                </div>
              )}

              {/* Dose History Logs for this Medicine */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
                  <span>Dose History & Adherence Log</span>
                  <span className="text-[11px] text-teal-700 font-semibold">Past 7 Days</span>
                </h4>

                <div className="space-y-2">
                  {doseLogs
                    .filter(l => l.medicine_id === selectedMedicine.id)
                    .map(log => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          {log.status === 'taken' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                          {log.status === 'skipped' && <XCircle className="w-4 h-4 text-rose-500" />}
                          {log.status === 'pending' && <Clock className="w-4 h-4 text-slate-400" />}
                          {log.status === 'snoozed' && <Clock className="w-4 h-4 text-amber-500" />}
                          <div>
                            <p className="font-bold text-slate-900">
                              {log.scheduled_date} at {log.scheduled_time} ({log.time_bucket})
                            </p>
                            {log.skipped_reason && (
                              <p className="text-[11px] text-rose-600">Reason: {log.skipped_reason}</p>
                            )}
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-extrabold ${
                          log.status === 'taken' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : log.status === 'skipped' 
                              ? 'bg-rose-100 text-rose-800' 
                              : 'bg-slate-200 text-slate-700'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
              <button
                onClick={() => {
                  onDeleteMedicine(selectedMedicine.id);
                  setSelectedMedicine(null);
                }}
                className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Remove
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onOpenReminderSettings(selectedMedicine);
                    setSelectedMedicine(null);
                  }}
                  className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <Bell className="w-3.5 h-3.5" /> Reminders
                </button>
                <button
                  onClick={() => {
                    onEditMedicine(selectedMedicine);
                    setSelectedMedicine(null);
                  }}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Refill Quick Dialog */}
      {showRefillDialog && selectedMedicine && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Refill {selectedMedicine.name}</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Add pharmacy refill tablets or bottles to update your cabinet count.
            </p>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {[10, 30, 60].map(qty => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setRefillAmount(qty)}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                    refillAmount === qty 
                      ? 'bg-teal-50 border-teal-600 text-teal-800' 
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  +{qty} {selectedMedicine.stock_unit}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Or Custom Quantity</label>
              <input
                type="number"
                min={1}
                value={refillAmount}
                onChange={(e) => setRefillAmount(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowRefillDialog(false)}
                className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onRefillMedicine(selectedMedicine.id, refillAmount);
                  setShowRefillDialog(false);
                  setSelectedMedicine(null);
                }}
                className="flex-1 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-md shadow-teal-600/20"
              >
                Confirm Refill
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
