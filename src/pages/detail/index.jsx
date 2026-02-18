import { useState, useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { coinApi } from "../../services/coinApi";
import Loader from "../../components/loader";
import Error from "../../components/error";
import CoinHeader from "./coin-header";
import CoinCard from "./coin-card";
import CoinDescription from "./coin-description";
import CoinPrice from "./coin-price";
import CoinStatsGrid from "./coin-stats-grid";
import Refresh from "../home/refresh"
const Detail = () => {

  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [coin, setCoin] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(7);


  // fiyat geçmişini çeken fonksiyon
  const fetchPriceHistory = useCallback(
    async (days = selectedPeriod) => {
      try {
        setHistoryLoading(true);
        const data = await coinApi.getPriceHistory(id, days);
        setPriceHistory(data);
      } catch (error) {
        setPriceHistory([]);
      } finally {
        setHistoryLoading(false);
      }
    },
    [id, selectedPeriod]
  );
  // coin detaylarını çeken fonksiyon
  const fetchCoinDetail = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await coinApi.getCoinDetail(id);
        // console.log(data)
        setCoin(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id]
  );
  // ilk yüklenme anında coin detay verisini ve fiyat geçmişini çek
  useEffect(() => {
    fetchCoinDetail();
    fetchPriceHistory();
  }, []);
  // seçili periyod her değiştiğinde güncel değeleri al
  useEffect(() => {
    if (coin) {
      // seçili perioda göre fiyat geçmişi al
      fetchPriceHistory(selectedPeriod);
      // coin detay verilerini çek
      fetchCoinDetail(true);
    }
  }, [selectedPeriod]);


  // verileri yenile
  const handleRefresh = () => {
    fetchCoinDetail(true);
    fetchPriceHistory();
  };

  if (loading) return <Loader />;

  if (error)
    return (
      <Error
        message={error.message}
        refetch={() => {
          fetchCoinDetail();
          fetchPriceHistory();
        }}
      />
    );

  return (
    <div className="space-y-6!">
      <CoinHeader coin={coin} handleRefresh={handleRefresh} refreshing={refreshing} />
      <CoinPrice coin={coin} />
      <CoinCard
        coin={coin}
        priceHistory={priceHistory}
        historyLoading={historyLoading}
        selectedPeriod={selectedPeriod}
        setSelectedPeriod={setSelectedPeriod}
      />
      <CoinStatsGrid coin={coin} />
      <CoinDescription coin={coin} />
      <Refresh show={refreshing} />
    </div>
  )
}

export default Detail