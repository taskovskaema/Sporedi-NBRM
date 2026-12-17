// Standalone Expo demo entry point. Do not overwrite the application's App.tsx.
import React from "react";
import Demo from "./Demo";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";
export async function exportLoanPDF(text: string) {
  const safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const { uri } = await Print.printToFileAsync({
    html:
      '<!doctype html><html lang="mk"><head><meta charset="utf-8"></head><body style="font:16px/1.6 sans-serif;color:#123d68;padding:32px"><h1>Кредитна понуда</h1><div style="white-space:pre-wrap;overflow-wrap:anywhere">' +
      safe +
      "</div></body></html>",
  });
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      UTI: "com.adobe.pdf",
    });
  else Alert.alert("Споделувањето PDF не е достапно на овој уред.");
}
export default function App() {
  return <Demo onPDF={exportLoanPDF} />;
}
