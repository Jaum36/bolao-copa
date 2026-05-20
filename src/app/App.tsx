import { useState, useMemo, useEffect } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Sun, Moon, LogOut } from "lucide-react";
import {
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import { collection, onSnapshot, doc, setDoc } from "firebase/firestore";
import { auth, db } from "./lib/firebase";

// Importações para os Toasts de Feedback
import { ToastContainer, toast } from "react-toastify";
import SuccessToast from "./components/toasts/SuccessToast";
import ErrorToast from "./components/toasts/ErrorToast";

import { Login } from "./components/Login";
import {
  MatchPrediction,
  Match,
  Prediction,
} from "./components/MatchPrediction";
import {
  FinalPredictions,
  FinalPrediction,
} from "./components/FinalPredictions";
import {
  AwardsPredictions,
  AwardsPrediction,
} from "./components/AwardsPredictions";
import { Leaderboard } from "./components/Leaderboard";
import { AdminPanel } from "./components/AdminPanel";

// Importação do Accordion para listar participantes
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/ui/accordion";

interface User {
  id: string;
  name: string;
  totalPoints: number;
  isAdmin?: boolean;
}

const toastConfig = {
  style: { padding: 0, background: "transparent", boxShadow: "none" },
  closeButton: false,
};

// ---------------------------------------------------------
// CALENDÁRIO OFICIAL DA FASE DE GRUPOS - COPA DO MUNDO 2026
// ---------------------------------------------------------
const mockMatches: Match[] = [
  // 11 de Junho
  {
    id: "1",
    homeTeam: "México",
    awayTeam: "África do Sul",
    date: "2026-06-11T16:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  {
    id: "2",
    homeTeam: "Coreia do Sul",
    awayTeam: "Tchéquia",
    date: "2026-06-11T23:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  // 12 de Junho
  {
    id: "3",
    homeTeam: "Canadá",
    awayTeam: "Bósnia-Herzegovina",
    date: "2026-06-12T16:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "4",
    homeTeam: "Estados Unidos",
    awayTeam: "Paraguai",
    date: "2026-06-12T22:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  // 13 de Junho
  {
    id: "6",
    homeTeam: "Austrália",
    awayTeam: "Turquia",
    date: "2026-06-13T01:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  {
    id: "8",
    homeTeam: "Catar",
    awayTeam: "Suíça",
    date: "2026-06-13T16:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "7",
    homeTeam: "Brasil",
    awayTeam: "Marrocos",
    date: "2026-06-13T19:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  {
    id: "5",
    homeTeam: "Haiti",
    awayTeam: "Escócia",
    date: "2026-06-13T22:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  // 14 de Junho
  {
    id: "10",
    homeTeam: "Alemanha",
    awayTeam: "Curaçao",
    date: "2026-06-14T14:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  {
    id: "11",
    homeTeam: "Holanda",
    awayTeam: "Japão",
    date: "2026-06-14T17:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  {
    id: "9",
    homeTeam: "Costa do Marfim",
    awayTeam: "Equador",
    date: "2026-06-14T20:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  {
    id: "12",
    homeTeam: "Suécia",
    awayTeam: "Tunísia",
    date: "2026-06-14T23:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  // 15 de Junho
  {
    id: "14",
    homeTeam: "Espanha",
    awayTeam: "Cabo Verde",
    date: "2026-06-15T13:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  {
    id: "16",
    homeTeam: "Bélgica",
    awayTeam: "Egito",
    date: "2026-06-15T16:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  {
    id: "13",
    homeTeam: "Arábia Saudita",
    awayTeam: "Uruguai",
    date: "2026-06-15T19:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  {
    id: "15",
    homeTeam: "Irã",
    awayTeam: "Nova Zelândia",
    date: "2026-06-15T22:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  // 16 de Junho
  {
    id: "20",
    homeTeam: "Áustria",
    awayTeam: "Jordânia",
    date: "2026-06-16T01:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
  {
    id: "17",
    homeTeam: "França",
    awayTeam: "Senegal",
    date: "2026-06-16T16:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  {
    id: "18",
    homeTeam: "Iraque",
    awayTeam: "Noruega",
    date: "2026-06-16T19:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  {
    id: "19",
    homeTeam: "Argentina",
    awayTeam: "Argélia",
    date: "2026-06-16T22:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
  // 17 de Junho
  {
    id: "23",
    homeTeam: "Portugal",
    awayTeam: "RD Congo",
    date: "2026-06-17T14:00:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  {
    id: "22",
    homeTeam: "Inglaterra",
    awayTeam: "Croácia",
    date: "2026-06-17T17:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "21",
    homeTeam: "Gana",
    awayTeam: "Panamá",
    date: "2026-06-17T20:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "24",
    homeTeam: "Uzbequistão",
    awayTeam: "Colômbia",
    date: "2026-06-17T23:00:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  // 18 de Junho
  {
    id: "25",
    homeTeam: "Tchéquia",
    awayTeam: "África do Sul",
    date: "2026-06-18T13:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  {
    id: "26",
    homeTeam: "Suíça",
    awayTeam: "Bósnia-Herzegovina",
    date: "2026-06-18T16:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "27",
    homeTeam: "Canadá",
    awayTeam: "Catar",
    date: "2026-06-18T19:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "28",
    homeTeam: "México",
    awayTeam: "Coreia do Sul",
    date: "2026-06-18T22:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  // 19 de Junho
  {
    id: "31",
    homeTeam: "Turquia",
    awayTeam: "Paraguai",
    date: "2026-06-19T01:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  {
    id: "32",
    homeTeam: "Estados Unidos",
    awayTeam: "Austrália",
    date: "2026-06-19T16:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  {
    id: "30",
    homeTeam: "Escócia",
    awayTeam: "Marrocos",
    date: "2026-06-19T19:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  {
    id: "29",
    homeTeam: "Brasil",
    awayTeam: "Haiti",
    date: "2026-06-19T22:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  // 20 de Junho
  {
    id: "36",
    homeTeam: "Tunísia",
    awayTeam: "Japão",
    date: "2026-06-20T01:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  {
    id: "35",
    homeTeam: "Holanda",
    awayTeam: "Suécia",
    date: "2026-06-20T14:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  {
    id: "33",
    homeTeam: "Alemanha",
    awayTeam: "Costa do Marfim",
    date: "2026-06-20T17:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  {
    id: "34",
    homeTeam: "Equador",
    awayTeam: "Curaçao",
    date: "2026-06-20T21:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  // 21 de Junho
  {
    id: "38",
    homeTeam: "Espanha",
    awayTeam: "Arábia Saudita",
    date: "2026-06-21T13:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  {
    id: "39",
    homeTeam: "Bélgica",
    awayTeam: "Irã",
    date: "2026-06-21T16:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  {
    id: "37",
    homeTeam: "Uruguai",
    awayTeam: "Cabo Verde",
    date: "2026-06-21T19:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  {
    id: "40",
    homeTeam: "Nova Zelândia",
    awayTeam: "Egito",
    date: "2026-06-21T22:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  // 22 de Junho
  {
    id: "44",
    homeTeam: "Jordânia",
    awayTeam: "Argélia",
    date: "2026-06-22T00:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
  {
    id: "43",
    homeTeam: "Argentina",
    awayTeam: "Áustria",
    date: "2026-06-22T14:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
  {
    id: "42",
    homeTeam: "França",
    awayTeam: "Iraque",
    date: "2026-06-22T18:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  {
    id: "41",
    homeTeam: "Noruega",
    awayTeam: "Senegal",
    date: "2026-06-22T21:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  // 23 de Junho
  {
    id: "47",
    homeTeam: "Portugal",
    awayTeam: "Uzbequistão",
    date: "2026-06-23T14:00:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  {
    id: "45",
    homeTeam: "Inglaterra",
    awayTeam: "Gana",
    date: "2026-06-23T17:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "46",
    homeTeam: "Panamá",
    awayTeam: "Croácia",
    date: "2026-06-23T20:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "48",
    homeTeam: "Colômbia",
    awayTeam: "RD Congo",
    date: "2026-06-23T23:00:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  // 24 de Junho
  {
    id: "51",
    homeTeam: "Suíça",
    awayTeam: "Canadá",
    date: "2026-06-24T16:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "52",
    homeTeam: "Bósnia-Herzegovina",
    awayTeam: "Catar",
    date: "2026-06-24T16:00:00-03:00",
    group: "Grupo B",
    finished: false,
  },
  {
    id: "49",
    homeTeam: "Escócia",
    awayTeam: "Brasil",
    date: "2026-06-24T19:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  {
    id: "50",
    homeTeam: "Marrocos",
    awayTeam: "Haiti",
    date: "2026-06-24T19:00:00-03:00",
    group: "Grupo C",
    finished: false,
  },
  {
    id: "53",
    homeTeam: "Tchéquia",
    awayTeam: "México",
    date: "2026-06-24T22:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  {
    id: "54",
    homeTeam: "África do Sul",
    awayTeam: "Coreia do Sul",
    date: "2026-06-24T22:00:00-03:00",
    group: "Grupo A",
    finished: false,
  },
  // 25 de Junho
  {
    id: "55",
    homeTeam: "Curaçao",
    awayTeam: "Costa do Marfim",
    date: "2026-06-25T17:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  {
    id: "56",
    homeTeam: "Equador",
    awayTeam: "Alemanha",
    date: "2026-06-25T17:00:00-03:00",
    group: "Grupo E",
    finished: false,
  },
  {
    id: "57",
    homeTeam: "Japão",
    awayTeam: "Suécia",
    date: "2026-06-25T20:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  {
    id: "58",
    homeTeam: "Tunísia",
    awayTeam: "Holanda",
    date: "2026-06-25T20:00:00-03:00",
    group: "Grupo F",
    finished: false,
  },
  {
    id: "59",
    homeTeam: "Turquia",
    awayTeam: "Estados Unidos",
    date: "2026-06-25T23:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  {
    id: "60",
    homeTeam: "Paraguai",
    awayTeam: "Austrália",
    date: "2026-06-25T23:00:00-03:00",
    group: "Grupo D",
    finished: false,
  },
  // 26 de Junho
  {
    id: "63",
    homeTeam: "Egito",
    awayTeam: "Irã",
    date: "2026-06-26T00:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  {
    id: "64",
    homeTeam: "Nova Zelândia",
    awayTeam: "Bélgica",
    date: "2026-06-26T00:00:00-03:00",
    group: "Grupo G",
    finished: false,
  },
  {
    id: "61",
    homeTeam: "Noruega",
    awayTeam: "França",
    date: "2026-06-26T16:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  {
    id: "62",
    homeTeam: "Senegal",
    awayTeam: "Iraque",
    date: "2026-06-26T16:00:00-03:00",
    group: "Grupo I",
    finished: false,
  },
  {
    id: "65",
    homeTeam: "Cabo Verde",
    awayTeam: "Arábia Saudita",
    date: "2026-06-26T21:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  {
    id: "66",
    homeTeam: "Uruguai",
    awayTeam: "Espanha",
    date: "2026-06-26T21:00:00-03:00",
    group: "Grupo H",
    finished: false,
  },
  // 27 de Junho
  {
    id: "67",
    homeTeam: "Panamá",
    awayTeam: "Inglaterra",
    date: "2026-06-27T18:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "68",
    homeTeam: "Croácia",
    awayTeam: "Gana",
    date: "2026-06-27T18:00:00-03:00",
    group: "Grupo L",
    finished: false,
  },
  {
    id: "71",
    homeTeam: "Colômbia",
    awayTeam: "Portugal",
    date: "2026-06-27T20:30:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  {
    id: "72",
    homeTeam: "RD Congo",
    awayTeam: "Uzbequistão",
    date: "2026-06-27T20:30:00-03:00",
    group: "Grupo K",
    finished: false,
  },
  {
    id: "69",
    homeTeam: "Argélia",
    awayTeam: "Áustria",
    date: "2026-06-27T23:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
  {
    id: "70",
    homeTeam: "Jordânia",
    awayTeam: "Argentina",
    date: "2026-06-27T23:00:00-03:00",
    group: "Grupo J",
    finished: false,
  },
];

const teams = Array.from(
  new Set(mockMatches.flatMap((m) => [m.homeTeam, m.awayTeam])),
).sort();

const players: string[] = [];

export default function App() {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Estados dos dados em tempo real
  const [users, setUsers] = useState<User[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchPredictions, setMatchPredictions] = useState<Prediction[]>([]);
  const [finalPredictions, setFinalPredictions] = useState<FinalPrediction[]>(
    [],
  );
  const [awardsPredictions, setAwardsPredictions] = useState<
    AwardsPrediction[]
  >([]);

  const [actualFinalResults, setActualFinalResults] = useState<{
    champion?: string;
    runnerUp?: string;
    third?: string;
  }>({});
  const [actualAwards, setActualAwards] = useState<{
    topScorer?: string;
    topAssist?: string;
    mvp?: string;
    bestGoalkeeper?: string;
    bestYoungPlayer?: string;
    bestDefender?: string;
  }>({});

  const [activeTab, setActiveTab] = useState("placar");
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [isDarkMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((doc) => doc.data() as User));
    });

    const unsubMatches = onSnapshot(collection(db, "matches"), (snap) => {
      const fetchedMatches = snap.docs.map((doc) => doc.data() as Match);
      if (fetchedMatches.length === 0) {
        mockMatches.forEach(async (m) => {
          await setDoc(doc(db, "matches", m.id), m);
        });
        setMatches(mockMatches);
      } else {
        setMatches(fetchedMatches.sort((a, b) => Number(a.id) - Number(b.id)));
      }
    });

    const unsubMatchPreds = onSnapshot(
      collection(db, "matchPredictions"),
      (snap) => {
        setMatchPredictions(snap.docs.map((doc) => doc.data() as Prediction));
      },
    );

    const unsubFinal = onSnapshot(
      collection(db, "finalPredictions"),
      (snap) => {
        setFinalPredictions(
          snap.docs.map((doc) => doc.data() as FinalPrediction),
        );
      },
    );

    const unsubAwards = onSnapshot(
      collection(db, "awardsPredictions"),
      (snap) => {
        setAwardsPredictions(
          snap.docs.map((doc) => doc.data() as AwardsPrediction),
        );
      },
    );

    const unsubFinalResults = onSnapshot(
      doc(db, "officialResults", "finalPhase"),
      (docSnap) => {
        if (docSnap.exists()) setActualFinalResults(docSnap.data() as any);
      },
    );

    const unsubOfficialAwards = onSnapshot(
      doc(db, "officialResults", "awards"),
      (docSnap) => {
        if (docSnap.exists()) setActualAwards(docSnap.data() as any);
      },
    );

    return () => {
      unsubUsers();
      unsubMatches();
      unsubMatchPreds();
      unsubFinal();
      unsubAwards();
      unsubFinalResults();
      unsubOfficialAwards();
    };
  }, [currentUser]);

  const handleLogout = () => signOut(auth);

  const isCurrentUserAdmin = useMemo(() => {
    return users.find((u) => u.id === currentUser?.uid)?.isAdmin === true;
  }, [users, currentUser]);

  const handleSaveMatchPrediction = async (prediction: Prediction) => {
    if (!currentUser) return;

    const match = matches.find((m) => m.id === prediction.matchId);
    if (match && (match.isLocked || match.finished)) {
      toast(
        <ErrorToast
          title="Palpites Encerrados"
          description="O administrador já bloqueou os palpites para esta partida."
        />,
        toastConfig,
      );
      return;
    }

    const docId = `${currentUser.uid}_${prediction.matchId}`;
    try {
      await setDoc(doc(db, "matchPredictions", docId), prediction);
      toast(
        <SuccessToast
          title="Palpite Salvo!"
          description="O seu placar foi registado."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível salvar o palpite."
        />,
        toastConfig,
      );
    }
  };

  const handleSaveFinalPrediction = async (prediction: FinalPrediction) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, "finalPredictions", currentUser.uid), prediction);
      toast(
        <SuccessToast
          title="Fase Final Salva!"
          description="As suas equipas foram registadas."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível salvar a Fase Final."
        />,
        toastConfig,
      );
    }
  };

  const handleSaveAwardsPrediction = async (prediction: AwardsPrediction) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, "awardsPredictions", currentUser.uid), prediction);
      toast(
        <SuccessToast
          title="Prémios Salvos!"
          description="Os seus jogadores foram registados."
        />,
        toastConfig,
      );
    } catch (error) {
      toast(
        <ErrorToast
          title="Erro"
          description="Não foi possível salvar os prémios."
        />,
        toastConfig,
      );
    }
  };

  const calculateUserPoints = (userId: string) => {
    let matchPoints = 0;
    let finalPoints = 0;
    let awardsPoints = 0;

    matchPredictions
      .filter((p) => p.userId === userId)
      .forEach((prediction) => {
        const match = matches.find((m) => m.id === prediction.matchId);
        if (
          match?.finished &&
          match.homeScore !== undefined &&
          match.awayScore !== undefined
        ) {
          const actualHome = match.homeScore;
          const actualAway = match.awayScore;
          const predHome = prediction.homeScore;
          const predAway = prediction.awayScore;

          if (predHome === actualHome && predAway === actualAway) {
            matchPoints += 12;
          } else {
            const actualWinner =
              actualHome > actualAway
                ? "home"
                : actualHome < actualAway
                  ? "away"
                  : "draw";
            const predWinner =
              predHome > predAway
                ? "home"
                : predHome < predAway
                  ? "away"
                  : "draw";
            if (actualWinner === predWinner) matchPoints += 5;
            if (predHome === actualHome) matchPoints += 3;
            if (predAway === actualAway) matchPoints += 3;
            if (
              Math.abs(actualHome - actualAway) ===
              Math.abs(predHome - predAway)
            )
              matchPoints += 4;
          }
        }
      });

    const finalPred = finalPredictions.find((p) => p.userId === userId);
    if (finalPred && actualFinalResults) {
      if (
        actualFinalResults.champion &&
        finalPred.champion === actualFinalResults.champion
      )
        finalPoints += 30;
      if (
        actualFinalResults.runnerUp &&
        finalPred.runnerUp === actualFinalResults.runnerUp
      )
        finalPoints += 18;
      if (
        actualFinalResults.third &&
        finalPred.third === actualFinalResults.third
      )
        finalPoints += 12;
    }

    const awardsPred = awardsPredictions.find((p) => p.userId === userId);
    if (awardsPred && actualAwards) {
      if (
        actualAwards.topScorer &&
        awardsPred.topScorer === actualAwards.topScorer
      )
        awardsPoints += 15;
      if (
        actualAwards.topAssist &&
        awardsPred.topAssist === actualAwards.topAssist
      )
        awardsPoints += 10;
      if (actualAwards.mvp && awardsPred.mvp === actualAwards.mvp)
        awardsPoints += 15;
      if (
        actualAwards.bestGoalkeeper &&
        awardsPred.bestGoalkeeper === actualAwards.bestGoalkeeper
      )
        awardsPoints += 12;
      if (
        actualAwards.bestYoungPlayer &&
        awardsPred.bestYoungPlayer === actualAwards.bestYoungPlayer
      )
        awardsPoints += 10;
      if (
        actualAwards.bestDefender &&
        awardsPred.bestDefender === actualAwards.bestDefender
      )
        awardsPoints += 10;
    }

    return {
      matchPoints,
      finalPoints,
      awardsPoints,
      totalPoints: matchPoints + finalPoints + awardsPoints,
    };
  };

  const leaderboardUsers = useMemo(() => {
    return users.map((user) => {
      const points = calculateUserPoints(user.id);
      return { id: user.id, name: user.name, ...points };
    });
  }, [
    users,
    matches,
    matchPredictions,
    finalPredictions,
    awardsPredictions,
    actualFinalResults,
    actualAwards,
  ]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 transition-colors">
        <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">
          A carregar aplicação...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={true}
        />
        <Login />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-6 transition-colors duration-300">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={true}
      />

      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">
              ⚽ Bolão da Copa 2026
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-3 rounded-full bg-white dark:bg-slate-800 shadow-md text-gray-800 dark:text-gray-200 hover:scale-105 transition-transform"
              aria-label="Alternar modo noturno"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md shadow-md font-medium transition-colors"
            >
              <LogOut size={18} /> Sair
            </button>
          </div>
        </header>

        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="grid grid-cols-2 sm:flex sm:flex-row gap-2 mb-6 bg-white dark:bg-slate-800 rounded-lg shadow-md p-2 transition-colors">
            <Tabs.Trigger
              value="placar"
              className="px-4 py-2 rounded-md font-medium transition-colors data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:text-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Placar
            </Tabs.Trigger>
            <Tabs.Trigger
              value="jogos"
              className="px-4 py-2 rounded-md font-medium transition-colors data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:text-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Jogos da Fase de Grupos
            </Tabs.Trigger>

            {/* A ABA DE PARTICIPANTES VEM AQUI */}
            <Tabs.Trigger
              value="participantes"
              className="px-4 py-2 rounded-md font-medium transition-colors data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:text-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Participantes
            </Tabs.Trigger>

            <Tabs.Trigger
              value="fase-final"
              className="px-4 py-2 rounded-md font-medium transition-colors data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:text-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Fase Final
            </Tabs.Trigger>
            <Tabs.Trigger
              value="premios"
              className="px-4 py-2 rounded-md font-medium transition-colors data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:text-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Prêmios
            </Tabs.Trigger>
            {isCurrentUserAdmin && (
              <Tabs.Trigger
                value="admin"
                className="px-4 py-2 rounded-md font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 data-[state=active]:bg-red-600 data-[state=active]:text-white transition-colors"
              >
                Administração
              </Tabs.Trigger>
            )}
          </Tabs.List>

          <Tabs.Content value="placar">
            <Leaderboard users={leaderboardUsers} />
          </Tabs.Content>

          <Tabs.Content value="jogos">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Grupo A",
                "Grupo B",
                "Grupo C",
                "Grupo D",
                "Grupo E",
                "Grupo F",
                "Grupo G",
                "Grupo H",
                "Grupo I",
                "Grupo J",
                "Grupo K",
                "Grupo L",
              ].map((group) => {
                const groupMatches = matches.filter((m) => m.group === group);
                return (
                  <div
                    key={group}
                    className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors h-fit"
                  >
                    <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100 border-b pb-2 dark:border-slate-700">
                      {group}
                    </h3>
                    <div className="space-y-3">
                      {groupMatches.map((match) => (
                        <MatchPrediction
                          key={match.id}
                          match={match}
                          userId={currentUser.uid}
                          prediction={matchPredictions.find(
                            (p) =>
                              p.matchId === match.id &&
                              p.userId === currentUser.uid,
                          )}
                          onSavePrediction={handleSaveMatchPrediction}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Tabs.Content>

          {/* O CONTEÚDO DA ABA DE PARTICIPANTES VEM AQUI */}
          <Tabs.Content value="participantes">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
              <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
                Palpites dos Participantes
              </h2>
              <Accordion type="single" collapsible className="w-full space-y-2">
                {users.map((user) => (
                  <AccordionItem
                    key={user.id}
                    value={user.id}
                    className="border dark:border-slate-700 rounded-md px-4"
                  >
                    <AccordionTrigger className="hover:no-underline py-4 text-gray-800 dark:text-gray-200">
                      <div className="flex justify-between w-full pr-4">
                        <span className="font-semibold">
                          {user.name} {user.id === currentUser.uid && "(Você)"}
                        </span>
                        <span className="text-blue-600 dark:text-blue-400">
                          {leaderboardUsers.find((u) => u.id === user.id)
                            ?.totalPoints || 0}{" "}
                          pts
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4 border-t dark:border-slate-700 space-y-6">
                      <div>
                        <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">
                          Jogos
                        </h4>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {matches.map((match) => (
                            <MatchPrediction
                              key={match.id}
                              match={match}
                              userId={user.id}
                              prediction={matchPredictions.find(
                                (p) =>
                                  p.matchId === match.id &&
                                  p.userId === user.id,
                              )}
                              onSavePrediction={() => {}}
                              readOnly={true}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <FinalPredictions
                            userId={user.id}
                            prediction={finalPredictions.find(
                              (p) => p.userId === user.id,
                            )}
                            teams={teams}
                            actualResults={actualFinalResults}
                            onSavePrediction={() => {}}
                            readOnly={true}
                          />
                        </div>
                        <div>
                          <AwardsPredictions
                            userId={user.id}
                            prediction={awardsPredictions.find(
                              (p) => p.userId === user.id,
                            )}
                            players={players}
                            actualAwards={actualAwards}
                            onSavePrediction={() => {}}
                            readOnly={true}
                          />
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </Tabs.Content>

          <Tabs.Content value="fase-final">
            <FinalPredictions
              userId={currentUser.uid}
              prediction={finalPredictions.find(
                (p) => p.userId === currentUser.uid,
              )}
              teams={teams}
              actualResults={actualFinalResults}
              onSavePrediction={handleSaveFinalPrediction}
            />
          </Tabs.Content>

          <Tabs.Content value="premios">
            <AwardsPredictions
              userId={currentUser.uid}
              prediction={awardsPredictions.find(
                (p) => p.userId === currentUser.uid,
              )}
              players={players}
              actualAwards={actualAwards}
              onSavePrediction={handleSaveAwardsPrediction}
            />
          </Tabs.Content>

          {isCurrentUserAdmin && (
            <Tabs.Content value="admin">
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors">
                <AdminPanel
                  matches={matches}
                  teams={teams}
                  players={players}
                  actualFinalResults={actualFinalResults}
                  actualAwards={actualAwards}
                />
              </div>
            </Tabs.Content>
          )}
        </Tabs.Root>
      </div>
    </div>
  );
}
