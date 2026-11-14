import { useNavigate } from 'react-router-dom';

export default function DashboardGatewayBanner() {
  const navigate = useNavigate();

  return (
    <div className="bg-canvas border border-hairline rounded-md p-4 sm:p-5 shadow-sm mt-4 text-center">
      <p className="text-body-md text-ink font-medium mb-3">
        Mau catat riwayat servis motormu? Buka Dashboard
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="w-full btn-secondary flex items-center justify-center gap-2 h-11 px-4 font-semibold text-sm rounded-lg active:scale-[0.98] transition-all cursor-pointer"
      >
        <span>Buka Dashboard Motorku</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-signature-coral" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
        </svg>
      </button>
    </div>
  );
}
