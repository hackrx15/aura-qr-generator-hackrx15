"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { 
  QrCode, 
  Link2, 
  FileText, 
  Wifi, 
  User, 
  Palette, 
  Download, 
  Layout, 
  Info, 
  Type,
  Sparkles
} from "lucide-react";
import { generateWifiString, generateVCardString } from "../utils/qr";
import styles from "./page.module.css";

type TabType = "url" | "text" | "wifi" | "vcard";
type FrameStyle = "none" | "classic" | "badge" | "bubble";

export default function QRCodeGenerator() {
  // Tabs State
  const [activeTab, setActiveTab] = useState<TabType>("url");

  // Inputs State
  const [url, setUrl] = useState("https://google.com");
  const [text, setText] = useState("Hello, World!");
  
  // WiFi State
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiEncryption, setWifiEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [wifiIsHidden, setWifiIsHidden] = useState(false);

  // vCard State
  const [vCardFirstName, setVCardFirstName] = useState("");
  const [vCardLastName, setVCardLastName] = useState("");
  const [vCardPhone, setVCardPhone] = useState("");
  const [vCardEmail, setVCardEmail] = useState("");
  const [vCardOrg, setVCardOrg] = useState("");
  const [vCardTitle, setVCardTitle] = useState("");
  const [vCardUrl, setVCardUrl] = useState("");

  // Styling Settings
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  
  // Frame Settings
  const [frameStyle, setFrameStyle] = useState<FrameStyle>("badge");
  const [frameText, setFrameText] = useState("SCAN ME");
  const [frameColor, setFrameColor] = useState("#8b5cf6");
  const [frameTextColor, setFrameTextColor] = useState("#ffffff");

  // Status message
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Canvas Reference
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Presets
  const fgPresets = [
    { name: "Black", color: "#000000" },
    { name: "Dark Indigo", color: "#1e1b4b" },
    { name: "Electric Blue", color: "#2563eb" },
    { name: "Neon Violet", color: "#8b5cf6" },
    { name: "Teal Green", color: "#059669" },
    { name: "Deep Crimson", color: "#b91c1c" },
    { name: "Hot Pink", color: "#db2777" },
  ];

  const bgPresets = [
    { name: "White", color: "#ffffff" },
    { name: "Soft Cream", color: "#fef3c7" },
    { name: "Ice Blue", color: "#eff6ff" },
    { name: "Mint Mint", color: "#ecfdf5" },
    { name: "Dark Charcoal", color: "#1f2937" },
    { name: "Transparent", color: "#00000000" },
  ];

  const framePresets = [
    { name: "Royal Purple", color: "#8b5cf6" },
    { name: "Electric Pink", color: "#ec4899" },
    { name: "Ocean Blue", color: "#3b82f6" },
    { name: "Emerald", color: "#10b981" },
    { name: "Sunset Orange", color: "#f97316" },
    { name: "Deep Charcoal", color: "#1f2937" },
  ];

  // Get current QR source string based on selected tab
  const getQRData = (): string => {
    switch (activeTab) {
      case "url":
        return url.trim() || "https://google.com";
      case "text":
        return text || " ";
      case "wifi":
        return generateWifiString(wifiSsid, wifiPassword, wifiEncryption, wifiIsHidden) || "WIFI:S:SSID;;";
      case "vcard":
        return generateVCardString({
          firstName: vCardFirstName,
          lastName: vCardLastName,
          phone: vCardPhone,
          email: vCardEmail,
          organization: vCardOrg,
          title: vCardTitle,
          url: vCardUrl
        });
      default:
        return "";
    }
  };

  // Warning check
  useEffect(() => {
    if (bgColor === "#00000000") {
      setWarningMessage("Note: Exporting with a transparent background might fail to scan on dark surfaces.");
    } else {
      setWarningMessage(null);
    }
  }, [bgColor]);

  // Live Canvas Renderer
  useEffect(() => {
    const drawQR = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const qrData = getQRData();

      try {
        // 1. Setup temporary canvas to render raw QR code
        const qrCanvas = document.createElement("canvas");
        const qrSize = 300;
        
        await QRCode.toCanvas(qrCanvas, qrData, {
          width: qrSize,
          margin: 1.5,
          errorCorrectionLevel: "H",
          color: {
            dark: fgColor,
            light: bgColor === "#00000000" ? "#ffffff" : bgColor // Use white for raw QR background inside frame if transparent chosen, or solid bgColor
          }
        });

        // 2. Clear main canvas and calculate dimensions depending on frame style
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let finalWidth = 340;
        let finalHeight = 340;
        
        if (frameStyle === "none") {
          finalWidth = qrSize;
          finalHeight = qrSize;
          
          canvas.width = finalWidth;
          canvas.height = finalHeight;
          
          // If transparent background is selected, draw transparent
          if (bgColor === "#00000000") {
            // Re-render directly to canvas with transparent bg
            await QRCode.toCanvas(canvas, qrData, {
              width: qrSize,
              margin: 1.5,
              errorCorrectionLevel: "H",
              color: {
                dark: fgColor,
                light: "#00000000"
              }
            });
            return;
          } else {
            ctx.drawImage(qrCanvas, 0, 0, qrSize, qrSize);
            return;
          }
        }

        // Set dimensions for framed mode
        if (frameStyle === "classic") {
          finalWidth = 340;
          finalHeight = 410;
        } else if (frameStyle === "badge") {
          finalWidth = 340;
          finalHeight = 420;
        } else if (frameStyle === "bubble") {
          finalWidth = 340;
          finalHeight = 430;
        }

        canvas.width = finalWidth;
        canvas.height = finalHeight;

        // Draw Frame Background
        ctx.fillStyle = frameColor;
        
        if (frameStyle === "badge" || frameStyle === "bubble") {
          // Rounded frame rect
          const radius = 24;
          const rectHeight = frameStyle === "bubble" ? finalHeight - 15 : finalHeight;
          
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.lineTo(finalWidth - radius, 0);
          ctx.quadraticCurveTo(finalWidth, 0, finalWidth, radius);
          ctx.lineTo(finalWidth, rectHeight - radius);
          ctx.quadraticCurveTo(finalWidth, rectHeight, finalWidth - radius, rectHeight);
          ctx.lineTo(radius, rectHeight);
          ctx.quadraticCurveTo(0, rectHeight, 0, rectHeight - radius);
          ctx.lineTo(0, radius);
          ctx.quadraticCurveTo(0, 0, radius, 0);
          ctx.closePath();
          ctx.fill();

          if (frameStyle === "bubble") {
            // Draw bubble tip
            ctx.beginPath();
            ctx.moveTo(finalWidth / 2 - 12, rectHeight);
            ctx.lineTo(finalWidth / 2 + 12, rectHeight);
            ctx.lineTo(finalWidth / 2, finalHeight);
            ctx.closePath();
            ctx.fillStyle = frameColor;
            ctx.fill();
          }
        } else if (frameStyle === "classic") {
          // Classic thick border frame
          ctx.fillRect(0, 0, finalWidth, finalHeight);
        }

        // Draw Inner Box for QR code
        const innerBoxX = 20;
        const innerBoxY = 20;
        const innerBoxSize = finalWidth - 40; // 300px
        
        ctx.fillStyle = bgColor === "#00000000" ? "#ffffff" : bgColor;
        
        // Slightly rounded inner box
        const innerRadius = 14;
        ctx.beginPath();
        ctx.moveTo(innerBoxX + innerRadius, innerBoxY);
        ctx.lineTo(innerBoxX + innerBoxSize - innerRadius, innerBoxY);
        ctx.quadraticCurveTo(innerBoxX + innerBoxSize, innerBoxY, innerBoxX + innerBoxSize, innerBoxY + innerRadius);
        ctx.lineTo(innerBoxX + innerBoxSize, innerBoxY + innerBoxSize - innerRadius);
        ctx.quadraticCurveTo(innerBoxX + innerBoxSize, innerBoxY + innerBoxSize, innerBoxX + innerBoxSize - innerRadius, innerBoxY + innerBoxSize);
        ctx.lineTo(innerBoxX + innerRadius, innerBoxY + innerBoxSize);
        ctx.quadraticCurveTo(innerBoxX, innerBoxY + innerBoxSize, innerBoxX, innerBoxY + innerBoxSize - innerRadius);
        ctx.lineTo(innerBoxX, innerBoxY + innerRadius);
        ctx.quadraticCurveTo(innerBoxX, innerBoxY, innerBoxX + innerRadius, innerBoxY);
        ctx.closePath();
        ctx.fill();

        // Draw the QR Code inside the inner box
        // Draw centered with a small padding
        const qrPadding = 10;
        ctx.drawImage(
          qrCanvas, 
          innerBoxX + qrPadding, 
          innerBoxY + qrPadding, 
          innerBoxSize - (qrPadding * 2), 
          innerBoxSize - (qrPadding * 2)
        );

        // Draw Frame Text
        if (frameStyle === "badge") {
          // Pill badge background for text
          const badgeW = 220;
          const badgeH = 40;
          const badgeX = (finalWidth - badgeW) / 2;
          const badgeY = 345;
          const badgeR = 20;

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(badgeX + badgeR, badgeY);
          ctx.lineTo(badgeX + badgeW - badgeR, badgeY);
          ctx.quadraticCurveTo(badgeX + badgeW, badgeY, badgeX + badgeW, badgeY + badgeR);
          ctx.lineTo(badgeX + badgeW, badgeY + badgeH - badgeR);
          ctx.quadraticCurveTo(badgeX + badgeW, badgeY + badgeH, badgeX + badgeW - badgeR, badgeY + badgeH);
          ctx.lineTo(badgeX + badgeR, badgeY + badgeH);
          ctx.quadraticCurveTo(badgeX, badgeY + badgeH, badgeX, badgeY + badgeH - badgeR);
          ctx.lineTo(badgeX, badgeY + badgeR);
          ctx.quadraticCurveTo(badgeX, badgeY, badgeX + badgeR, badgeY);
          ctx.closePath();
          ctx.fill();

          // Text centered in badge
          ctx.font = "bold 16px sans-serif";
          ctx.fillStyle = frameColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(frameText.toUpperCase(), finalWidth / 2, badgeY + badgeH / 2);
        } else {
          // Draw standard text below QR code
          ctx.font = "bold 22px sans-serif";
          ctx.fillStyle = frameTextColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          
          const textY = frameStyle === "classic" ? 365 : 360;
          ctx.fillText(frameText.toUpperCase(), finalWidth / 2, textY);
        }
      } catch (err) {
        console.error("Failed to render QR Code", err);
      }
    };

    drawQR();
  }, [activeTab, url, text, wifiSsid, wifiPassword, wifiEncryption, wifiIsHidden, vCardFirstName, vCardLastName, vCardPhone, vCardEmail, vCardOrg, vCardTitle, vCardUrl, fgColor, bgColor, frameStyle, frameText, frameColor, frameTextColor]);

  // Handle PNG Export
  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `qrcode_${activeTab}_${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Handle SVG Export
  const exportSVG = async () => {
    const qrData = getQRData();
    const qrSize = 300;

    try {
      // 1. Get raw QR SVG
      const rawQrSvg = await QRCode.toString(qrData, {
        type: "svg",
        margin: 1.5,
        errorCorrectionLevel: "H",
        color: {
          dark: fgColor,
          light: bgColor === "#00000000" ? "#ffffff" : bgColor
        }
      });

      // Extract raw paths from generated SVG
      const innerContent = rawQrSvg.replace(/<svg[^>]*>/, "").replace(/<\/svg>/, "");

      let finalWidth = 340;
      let finalHeight = 340;
      let svgContent = "";

      if (frameStyle === "none") {
        finalWidth = qrSize;
        finalHeight = qrSize;
        
        // Re-generate raw QR with transparent background if requested
        const directQrSvg = await QRCode.toString(qrData, {
          type: "svg",
          margin: 1.5,
          errorCorrectionLevel: "H",
          color: {
            dark: fgColor,
            light: bgColor
          }
        });
        
        const blob = new Blob([directQrSvg], { type: "image/svg+xml" });
        const link = document.createElement("a");
        link.download = `qrcode_${activeTab}_${Date.now()}.svg`;
        link.href = URL.createObjectURL(blob);
        link.click();
        return;
      }

      if (frameStyle === "classic") {
        finalWidth = 340;
        finalHeight = 410;
      } else if (frameStyle === "badge") {
        finalWidth = 340;
        finalHeight = 420;
      } else if (frameStyle === "bubble") {
        finalWidth = 340;
        finalHeight = 430;
      }

      // Build SVG Markup manually to replicate Canvas design
      svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${finalWidth}" height="${finalHeight}" viewBox="0 0 ${finalWidth} ${finalHeight}">`;

      if (frameStyle === "badge" || frameStyle === "bubble") {
        const rectHeight = frameStyle === "bubble" ? finalHeight - 15 : finalHeight;
        // Rounded frame rect
        svgContent += `<rect width="${finalWidth}" height="${rectHeight}" rx="24" ry="24" fill="${frameColor}" />`;

        if (frameStyle === "bubble") {
          // Bubble tip
          svgContent += `<polygon points="${finalWidth / 2 - 12},${rectHeight} ${finalWidth / 2 + 12},${rectHeight} ${finalWidth / 2},${finalHeight}" fill="${frameColor}" />`;
        }
      } else if (frameStyle === "classic") {
        svgContent += `<rect width="${finalWidth}" height="${finalHeight}" fill="${frameColor}" />`;
      }

      // Inner box for QR Code
      const innerBoxX = 20;
      const innerBoxY = 20;
      const innerBoxSize = finalWidth - 40; // 300px
      const innerBg = bgColor === "#00000000" ? "#ffffff" : bgColor;
      svgContent += `<rect x="${innerBoxX}" y="${innerBoxY}" width="${innerBoxSize}" height="${innerBoxSize}" rx="14" ry="14" fill="${innerBg}" />`;

      // Scale factor to embed the QR code inside the 280px padded area (QR inner is 300, we fit it inside 280)
      const qrPadding = 10;
      const qrFitSize = innerBoxSize - (qrPadding * 2); // 280px
      const scale = qrFitSize / qrSize;
      const translateX = innerBoxX + qrPadding;
      const translateY = innerBoxY + qrPadding;

      // Group for raw QR code paths
      svgContent += `<g transform="translate(${translateX}, ${translateY}) scale(${scale})">${innerContent}</g>`;

      // Frame text
      if (frameStyle === "badge") {
        const badgeW = 220;
        const badgeH = 40;
        const badgeX = (finalWidth - badgeW) / 2;
        const badgeY = 345;
        svgContent += `<rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeH}" rx="20" ry="20" fill="#ffffff" />`;
        svgContent += `<text x="${finalWidth / 2}" y="${badgeY + badgeH / 2}" fill="${frameColor}" font-family="sans-serif" font-weight="bold" font-size="16" text-anchor="middle" dominant-baseline="middle">${frameText.toUpperCase()}</text>`;
      } else {
        const textY = frameStyle === "classic" ? 370 : 365;
        svgContent += `<text x="${finalWidth / 2}" y="${textY}" fill="${frameTextColor}" font-family="sans-serif" font-weight="bold" font-size="22" text-anchor="middle" dominant-baseline="middle">${frameText.toUpperCase()}</text>`;
      }

      svgContent += `</svg>`;

      // Download SVG
      const blob = new Blob([svgContent], { type: "image/svg+xml" });
      const link = document.createElement("a");
      link.download = `qrcode_${activeTab}_${Date.now()}.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
    } catch (err) {
      console.error("Failed to generate SVG export", err);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <h1 className={styles.logo}>
          <Sparkles size={36} style={{ color: "var(--accent-purple)" }} />
          AuraQR
        </h1>
        <p className={styles.tagline}>
          สร้าง QR Code สีสันสดใสสวยงาม พร้อมแต่งโครงข้อความ ปรับแต่งสี และดาวน์โหลดได้ทันที
        </p>
      </header>

      {/* Main Grid */}
      <main className={styles.layoutGrid}>
        
        {/* Left Side: Configuration Controls */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <QrCode size={20} /> ข้อมูล QR Code
          </h2>
          
          {/* Tab Selector */}
          <div className={styles.tabs}>
            <button 
              className={`${styles.tabButton} ${activeTab === "url" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("url")}
            >
              <Link2 size={16} /> URL
            </button>
            <button 
              className={`${styles.tabButton} ${activeTab === "text" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("text")}
            >
              <FileText size={16} /> ข้อความ
            </button>
            <button 
              className={`${styles.tabButton} ${activeTab === "wifi" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("wifi")}
            >
              <Wifi size={16} /> WiFi
            </button>
            <button 
              className={`${styles.tabButton} ${activeTab === "vcard" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("vcard")}
            >
              <User size={16} /> vCard
            </button>
          </div>

          {/* Form Fields based on tab */}
          <div className={styles.form}>
            {activeTab === "url" && (
              <div className={styles.formGroup}>
                <label className={styles.label}>ลิ้งค์ URL</label>
                <input 
                  type="url" 
                  className={styles.input}
                  placeholder="https://example.com" 
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
            )}

            {activeTab === "text" && (
              <div className={styles.formGroup}>
                <label className={styles.label}>ข้อความทั่วไป</label>
                <textarea 
                  className={styles.textarea}
                  placeholder="พิมพ์ข้อความที่คุณต้องการใส่ใน QR Code..." 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>
            )}

            {activeTab === "wifi" && (
              <div className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>SSID (ชื่อ Wi-Fi)</label>
                  <input 
                    type="text" 
                    className={styles.input}
                    placeholder="เช่น MyHomeWiFi" 
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                  />
                </div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>รหัสผ่าน</label>
                    <input 
                      type="password" 
                      className={styles.input}
                      placeholder="รหัสผ่านเชื่อมต่อ" 
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>ประเภทการเข้ารหัส</label>
                    <select 
                      className={styles.select}
                      value={wifiEncryption}
                      onChange={(e) => setWifiEncryption(e.target.value as any)}
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">ไม่มีรหัสผ่าน (เปิดสาธารณะ)</option>
                    </select>
                  </div>
                </div>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    className={styles.checkbox}
                    checked={wifiIsHidden}
                    onChange={(e) => setWifiIsHidden(e.target.checked)}
                  />
                  เป็นเครือข่ายที่ซ่อนอยู่ (Hidden Network)
                </label>
              </div>
            )}

            {activeTab === "vcard" && (
              <div className={styles.form}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>ชื่อจริง</label>
                    <input 
                      type="text" 
                      className={styles.input}
                      placeholder="เช่น สมชาย" 
                      value={vCardFirstName}
                      onChange={(e) => setVCardFirstName(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>นามสกุล</label>
                    <input 
                      type="text" 
                      className={styles.input}
                      placeholder="เช่น ดีใจ" 
                      value={vCardLastName}
                      onChange={(e) => setVCardLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>เบอร์โทรศัพท์</label>
                    <input 
                      type="tel" 
                      className={styles.input}
                      placeholder="เช่น 0891234567" 
                      value={vCardPhone}
                      onChange={(e) => setVCardPhone(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>อีเมล</label>
                    <input 
                      type="email" 
                      className={styles.input}
                      placeholder="เช่น somchai@email.com" 
                      value={vCardEmail}
                      onChange={(e) => setVCardEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>บริษัท / องค์กร</label>
                    <input 
                      type="text" 
                      className={styles.input}
                      placeholder="เช่น บริษัท สตาร์ทอัพ จำกัด" 
                      value={vCardOrg}
                      onChange={(e) => setVCardOrg(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>ตำแหน่ง</label>
                    <input 
                      type="text" 
                      className={styles.input}
                      placeholder="เช่น Developer" 
                      value={vCardTitle}
                      onChange={(e) => setVCardTitle(e.target.value)}
                    />
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>เว็บไซต์</label>
                  <input 
                    type="url" 
                    className={styles.input}
                    placeholder="เช่น https://somchai.dev" 
                    value={vCardUrl}
                    onChange={(e) => setVCardUrl(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Color Settings */}
          <div className={styles.customizeSection}>
            <h2 className={styles.cardTitle} style={{ border: "none", paddingBottom: 0 }}>
              <Palette size={20} /> ปรับแต่งสี QR Code
            </h2>
            
            <div className={styles.colorPickerRow}>
              {/* Foreground Color */}
              <div className={styles.colorPickerBox}>
                <label className={styles.label}>สีตัว QR Code (Foreground)</label>
                <div className={styles.colorPickerWrapper}>
                  <input 
                    type="color" 
                    className={styles.colorPickerInput}
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                  />
                  <input 
                    type="text" 
                    className={styles.input} 
                    style={{ width: "100px", padding: "0.5rem" }}
                    value={fgColor} 
                    onChange={(e) => setFgColor(e.target.value)}
                  />
                </div>
                <div className={styles.colorPresets}>
                  {fgPresets.map((preset) => (
                    <button
                      key={preset.color}
                      className={`${styles.presetBtn} ${fgColor === preset.color ? styles.presetBtnActive : ""}`}
                      style={{ backgroundColor: preset.color === "#00000000" ? "#ffffff" : preset.color }}
                      title={preset.name}
                      onClick={() => setFgColor(preset.color)}
                    />
                  ))}
                </div>
              </div>

              {/* Background Color */}
              <div className={styles.colorPickerBox}>
                <label className={styles.label}>สีพื้นหลัง QR (Background)</label>
                <div className={styles.colorPickerWrapper}>
                  <input 
                    type="color" 
                    className={styles.colorPickerInput}
                    value={bgColor === "#00000000" ? "#ffffff" : bgColor}
                    disabled={bgColor === "#00000000"}
                    onChange={(e) => setBgColor(e.target.value)}
                  />
                  <input 
                    type="text" 
                    className={styles.input} 
                    style={{ width: "100px", padding: "0.5rem" }}
                    value={bgColor === "#00000000" ? "Transparent" : bgColor} 
                    onChange={(e) => setBgColor(e.target.value === "Transparent" ? "#00000000" : e.target.value)}
                  />
                </div>
                <div className={styles.colorPresets}>
                  {bgPresets.map((preset) => (
                    <button
                      key={preset.color}
                      className={`${styles.presetBtn} ${bgColor === preset.color ? styles.presetBtnActive : ""}`}
                      style={{ 
                        backgroundColor: preset.color === "#00000000" ? "#ffffff" : preset.color,
                        backgroundImage: preset.color === "#00000000" ? "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)" : "none",
                        backgroundSize: preset.color === "#00000000" ? "8px 8px" : "auto",
                        backgroundPosition: preset.color === "#00000000" ? "0 0, 0 4px, 4px -4px, -4px 0" : "0 0"
                      }}
                      title={preset.name}
                      onClick={() => setBgColor(preset.color)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Frame & Text Options */}
          <div className={styles.customizeSection}>
            <h2 className={styles.cardTitle} style={{ border: "none", paddingBottom: 0 }}>
              <Type size={20} /> โครงและข้อความ (Frame Text)
            </h2>

            {/* Frame Style Picker */}
            <div className={styles.formGroup}>
              <label className={styles.label}>สไตล์โครง QR Code</label>
              <div className={styles.frameGrid}>
                {(["none", "classic", "badge", "bubble"] as FrameStyle[]).map((style) => (
                  <button
                    key={style}
                    className={`${styles.frameOptionCard} ${frameStyle === style ? styles.frameOptionActive : ""}`}
                    onClick={() => setFrameStyle(style)}
                  >
                    <span style={{ fontSize: "1.2rem", fontWeight: "bold" }}>
                      {style === "none" && "❑"}
                      {style === "classic" && "█"}
                      {style === "badge" && "📛"}
                      {style === "bubble" && "💬"}
                    </span>
                    <span style={{ textTransform: "capitalize" }}>
                      {style === "none" && "ไม่มีโครง"}
                      {style === "classic" && "คลาสสิก"}
                      {style === "badge" && "ป้ายชื่อ"}
                      {style === "bubble" && "คำพูด"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {frameStyle !== "none" && (
              <div className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>ข้อความบนโครง</label>
                  <input 
                    type="text" 
                    maxLength={18}
                    className={styles.input} 
                    placeholder="เช่น SCAN ME, VISIT US"
                    value={frameText}
                    onChange={(e) => setFrameText(e.target.value)}
                  />
                </div>

                <div className={styles.colorPickerRow}>
                  {/* Frame Background Color */}
                  <div className={styles.colorPickerBox}>
                    <label className={styles.label}>สีของโครง (Frame Background)</label>
                    <div className={styles.colorPickerWrapper}>
                      <input 
                        type="color" 
                        className={styles.colorPickerInput}
                        value={frameColor}
                        onChange={(e) => setFrameColor(e.target.value)}
                      />
                      <input 
                        type="text" 
                        className={styles.input} 
                        style={{ width: "100px", padding: "0.5rem" }}
                        value={frameColor} 
                        onChange={(e) => setFrameColor(e.target.value)}
                      />
                    </div>
                    <div className={styles.colorPresets}>
                      {framePresets.map((preset) => (
                        <button
                          key={preset.color}
                          className={`${styles.presetBtn} ${frameColor === preset.color ? styles.presetBtnActive : ""}`}
                          style={{ backgroundColor: preset.color }}
                          title={preset.name}
                          onClick={() => setFrameColor(preset.color)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Frame Text Color */}
                  {frameStyle !== "badge" && (
                    <div className={styles.colorPickerBox}>
                      <label className={styles.label}>สีตัวอักษรโครง (Text Color)</label>
                      <div className={styles.colorPickerWrapper}>
                        <input 
                          type="color" 
                          className={styles.colorPickerInput}
                          value={frameTextColor}
                          onChange={(e) => setFrameTextColor(e.target.value)}
                        />
                        <input 
                          type="text" 
                          className={styles.input} 
                          style={{ width: "100px", padding: "0.5rem" }}
                          value={frameTextColor} 
                          onChange={(e) => setFrameTextColor(e.target.value)}
                        />
                      </div>
                      <div className={styles.colorPresets}>
                        {[{ name: "White", color: "#ffffff" }, { name: "Black", color: "#000000" }, { name: "Yellow", color: "#fef08a" }].map((preset) => (
                          <button
                            key={preset.color}
                            className={`${styles.presetBtn} ${frameTextColor === preset.color ? styles.presetBtnActive : ""}`}
                            style={{ backgroundColor: preset.color }}
                            title={preset.name}
                            onClick={() => setFrameTextColor(preset.color)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Side: Live Preview & Export */}
        <section className={styles.previewSticky}>
          <h2 className={styles.cardTitle} style={{ width: "100%", maxWidth: "360px" }}>
            <Layout size={20} /> แสดงผล (Preview)
          </h2>

          {warningMessage && (
            <div className={styles.infoBanner} style={{ width: "100%", maxWidth: "360px" }}>
              <Info size={16} style={{ flexShrink: 0 }} />
              <span>{warningMessage}</span>
            </div>
          )}

          {/* QR Code Container */}
          <div className={styles.qrWrapperOuter}>
            <canvas 
              ref={canvasRef} 
              style={{ 
                maxWidth: "100%", 
                height: "auto", 
                borderRadius: frameStyle === "none" ? "12px" : "20px",
                display: "block"
              }} 
            />
          </div>

          {/* Export Actions */}
          <div className={styles.exportActions}>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={exportPNG}>
              <Download size={18} /> Export PNG
            </button>
            <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={exportSVG}>
              <Download size={18} /> Export SVG
            </button>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} AuraQR. built with Next.js & Vanilla CSS.</p>
      </footer>
    </div>
  );
}
