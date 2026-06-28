import { useState, useRef } from 'react';
import { FileText, Download, Printer, Loader2, CheckCircle } from 'lucide-react';
import { cn } from '../App';

export default function Reports() {
  const [generating, setGenerating] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const generatePDF = () => {
    setGenerating(true);
    // Mocking PDF generation process
    setTimeout(() => {
      setGenerating(false);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {downloaded && (
        <div className="absolute top-0 right-0 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span>Report downloaded successfully!</span>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Reports</h1>
          <p className="text-zinc-400 mt-2">Generate professional PDF reports of your fitness journey.</p>
        </div>
        <button 
          onClick={generatePDF}
          disabled={generating}
          className="px-6 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {generating ? 'Generating...' : 'Download PDF'}
        </button>
      </div>

      <div className="border border-zinc-800 bg-zinc-900/30 p-8 rounded-2xl overflow-x-auto">
        {/* Hidden from actual view but used for PDF generation if we wanted a clean slate, but let's just make it visible */}
        <div 
          ref={reportRef} 
          className="bg-zinc-950 text-zinc-50 p-8 min-w-[800px] max-w-4xl mx-auto"
        >
          <div className="border-b border-zinc-800 pb-6 mb-8 flex justify-between items-end">
            <div>
              <h2 className="text-4xl font-bold text-emerald-500 tracking-tight">FitPlus</h2>
              <p className="text-zinc-400 mt-1">Monthly Progress Report</p>
            </div>
            <div className="text-right">
              <p className="font-medium">Prepared for: Athlete</p>
              <p className="text-sm text-zinc-500">Date: October 2023</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-bold border-b border-zinc-800 pb-2 mb-4">Body Composition</h3>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Starting Weight</span>
                  <span className="font-medium">-- kg</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Current Weight</span>
                  <span className="font-medium">-- kg</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Body Fat</span>
                  <span className="font-medium">--%</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-bold border-b border-zinc-800 pb-2 mb-4">Training Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Total Workouts</span>
                  <span className="font-medium">0 sessions</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Total Volume</span>
                  <span className="font-medium">0 kg</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-2 text-sm">
                  <span className="text-zinc-400">Consistency Score</span>
                  <span className="font-medium">--%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold border-b border-zinc-800 pb-2 mb-4">Key Achievements (PRs)</h3>
            <div className="text-sm text-zinc-500 py-4">No personal records set yet.</div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold border-b border-zinc-800 pb-2 mb-4">AI Coach Recommendations</h3>
            <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-900 p-4 rounded-lg border border-zinc-800">
              Welcome to FitPlus! Start by logging your first workout and adding your body metrics. Once you have some data, I'll generate personalized recommendations to help you reach your goals.
            </p>
          </div>
          
          <div className="text-center pt-8 border-t border-zinc-800 mt-16">
            <p className="text-xs text-zinc-500">Generated automatically by FitPlus - The future of personal training.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
