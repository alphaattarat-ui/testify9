// components/AvatarSession/AvatarControls.tsx

import { ToggleGroup, ToggleGroupItem } from "@radix-ui/react-toggle-group";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

import { useVoiceChat } from "../logic/useVoiceChat";
import { useInterrupt } from "../logic/useInterrupt";
import { useStreamingAvatarContext } from "../logic/context";
import { Button } from "../Button";
import { AudioInput } from "./AudioInput";
import { TextInput } from "./TextInput";

interface AvatarControlsProps {
  onStop: () => void;
  onClearMessages: () => void;
  knowledgeBaseName: string;
}

export const AvatarControls: React.FC<AvatarControlsProps> = ({ onStop, onClearMessages, knowledgeBaseName }) => {
  const router = useRouter();
  const { isVoiceChatLoading, isVoiceChatActive, startVoiceChat, stopVoiceChat } = useVoiceChat();
  const { interrupt } = useStreamingAvatarContext();
  const { messages } = useStreamingAvatarContext();

  const [isStopping, setIsStopping] = useState(false);

  const handleStopSession = async () => {
    setIsStopping(true);
    try {
      const sessionData = {
        knowledgeBaseName,
        sessionStartTime: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // Placeholder
        sessionEndTime: new Date().toISOString(),
        duration: "10 minutes", // Placeholder
        userName: "User", // Placeholder
        chatHistory: messages,
      };

      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sessionData),
      });

      if (!response.ok) {
        throw new Error("Failed to generate report.");
      }

      const { report } = await response.json();
      const reportData = {
        report,
        sessionData,
      };
      const queryString = encodeURIComponent(JSON.stringify(reportData));
      
      router.push(`/report?data=${queryString}`);

    } catch (error) {
      console.error("Error stopping session:", error);
      alert("Could not generate the report. Please try again.");
    } finally {
      setIsStopping(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full items-center">
      <div className="w-full flex justify-center px-4 mb-3">
        <Button
          className="!bg-blue-600 hover:!bg-blue-700 !text-white font-bold px-6 py-3"
          onClick={handleStopSession}
          disabled={isStopping}
        >
          {isStopping ? "Generating Report..." : "Generate Report"}
        </Button>
      </div>

      <ToggleGroup
        className={`bg-zinc-700 rounded-lg p-1 ${isVoiceChatLoading ? "opacity-50" : ""}`}
        disabled={isVoiceChatLoading}
        type="single"
        value={isVoiceChatActive || isVoiceChatLoading ? "voice" : "text"}
        onValueChange={(value) => {
          if (value === "voice" && !isVoiceChatActive && !isVoiceChatLoading) {
            startVoiceChat();
          } else if (value === "text" && isVoiceChatActive && !isVoiceChatLoading) {
            stopVoiceChat();
          }
        }}
      >
        <ToggleGroupItem className="data-[state=on]:bg-zinc-800 rounded-lg p-2 text-sm w-[90px] text-center" value="voice">
          Voice Chat
        </ToggleGroupItem>
        <ToggleGroupItem className="data-[state=on]:bg-zinc-800 rounded-lg p-2 text-sm w-[90px] text-center" value="text">
          Text Chat
        </ToggleGroupItem>
      </ToggleGroup>
      {isVoiceChatActive || isVoiceChatLoading ? <AudioInput /> : <TextInput />}
    </div>
  );
};