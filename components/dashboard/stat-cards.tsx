"use client";

import { TrendingUp, TrendingDown, DollarSign, Users, Wallet, BarChart3 } from "lucide-react";
import { applyDailyGrowth } from "@/lib/daily-growth";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
}

function StatCard({ title, value, change, isPositive, icon }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-gradient-to-br from-amber-400 to-amber-500 rounded-lg shadow-md">
          {icon}
        </div>
        <div className={`flex items-center space-x-1 text-sm font-semibold ${
          isPositive ? "text-green-600" : "text-red-600"
        }`}>
          {isPositive ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
          )}
          <span>{change}</span>
        </div>
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

interface StatCardsProps {
  userName: string;
}

export function StatCards({ userName }: StatCardsProps) {
  const basePortfolio = 3892450;
  const targetPortfolio = userName === "hushmoney" ? 590000 : 306000;
  const scale = targetPortfolio / basePortfolio;

  const baseTotalInvestment = 2456890;
  const baseMonthlyReturns = 145230;

  const scaledPortfolio = applyDailyGrowth(
    Math.round(targetPortfolio),
    0.025,
    `portfolioValue_${userName}`,
    `portfolioValueDate_${userName}`
  );

  const [totalInvestment, setTotalInvestment] = useState(() => {
    if (typeof window === "undefined") return Math.round(baseTotalInvestment * scale);
    const stored = localStorage.getItem(`totalInvestment_${userName}`);
    return stored ? parseInt(stored) : Math.round(baseTotalInvestment * scale);
  });
  const [monthlyReturns, setMonthlyReturns] = useState(() => {
    if (typeof window === "undefined") return Math.round(baseMonthlyReturns * scale);
    const stored = localStorage.getItem(`monthlyReturns_${userName}`);
    return stored ? parseInt(stored) : Math.round(baseMonthlyReturns * scale);
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalInvestment((prev) => {
        const next = Math.round(prev * 1.005);
        localStorage.setItem(`totalInvestment_${userName}`, String(next));
        return next;
      });
      setMonthlyReturns((prev) => {
        const next = Math.round(prev * 1.005);
        localStorage.setItem(`monthlyReturns_${userName}`, String(next));
        return next;
      });
    }, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [userName]);

  useEffect(() => {
    const addTask = async () => {
      const { data, error } = await supabase.from("transactions").insert({
        amount: 100,
        type: "buy",
        price: 434.4,
        total: 3232.3,
        status: "completed",
        transaction_id: "TXN0002",
      });
      if (error) console.error(error);
      else console.log(data);
    };
    const fetchStats = async () => {
      const { data, error } = await supabase.from("transactions").select("*");
      if (error) console.error(error);
      else console.log(data);
    };
    const getUsername = async () => {
      const { data, error } = await supabase.from("profile").select("*");
      if (error) console.error(error);
      else console.log(data);
    };
    getUsername();
    addTask();
    fetchStats();
  }, []);

  const stats = [
    {
      title: "Total Investment",
      value: `£${totalInvestment.toLocaleString()}`,
      change: "+12.5%",
      isPositive: true,
      icon: <DollarSign className="w-6 h-6 text-white" />,
    },
    {
      title: "Portfolio Value",
      value: `£${scaledPortfolio.toLocaleString()}`,
      change: "+15.3%",
      isPositive: true,
      icon: <Wallet className="w-6 h-6 text-white" />,
    },
    {
      title: "Monthly Returns",
      value: `£${monthlyReturns.toLocaleString()}`,
      change: "-2.4%",
      isPositive: false,
      icon: <BarChart3 className="w-6 h-6 text-white" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}