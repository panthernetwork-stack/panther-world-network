import React, { useState } from "react";
import { Copy, Check, ExternalLink, FileText, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FadeIn from "@/components/ui/FadeIn";
import { TOKENS } from "@/components/token/tokenConfig";
import { toast } from "sonner";

export default function ContractAddresses() {
  const [copied, setCopied] = useState(null);

  const handleCopy = async (symbol, address) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(symbol);
      toast.success(`${symbol} contract address copied`);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Unable to copy to clipboard");
    }
  };

  const shorten = (addr) =>
    addr.length > 14 ? `${addr.slice(0, 8)}…${addr.slice(-6)}` : addr;

  return (
    <FadeIn>
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-yellow-400" />
        <h2 className="text-xl font-black text-white uppercase tracking-tight">
          Contract Addresses
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TOKENS.map((token) => {
          const hasContract = token.contractAddress && token.contractAddress.length > 0;
          return (
            <Card
              key={token.symbol}
              className={`bg-gradient-to-br ${token.bgTint} ${token.border} border-2 p-5`}
            >
              <div className="flex items-center gap-2 mb-4">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${token.gradient} flex items-center justify-center flex-shrink-0`}
                >
                  <span className="text-black font-black text-[10px]">
                    {token.symbol.slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-black text-white text-sm">{token.symbol}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">{token.role}</p>
                </div>
              </div>

              {hasContract ? (
                <>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5">
                    Contract Address
                  </p>
                  <div className="bg-black/40 rounded-md p-3 border border-white/10 mb-3">
                    <p className="text-xs font-mono text-white break-all leading-relaxed">
                      {token.contractAddress}
                    </p>
                  </div>
                  <a
                    href={token.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full mb-2"
                  >
                    <Button
                      size="sm"
                      className={`w-full bg-gradient-to-r ${token.gradient} hover:opacity-90 text-black font-bold uppercase tracking-wide`}
                    >
                      <ShieldCheck className="w-4 h-4 mr-1.5" /> Verify on BscScan
                    </Button>
                  </a>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-white/20 text-gray-300 hover:bg-white/10"
                      onClick={() => handleCopy(token.symbol, token.contractAddress)}
                    >
                      {copied === token.symbol ? (
                        <>
                          <Check className="w-3.5 h-3.5 mr-1 text-green-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 mr-1" /> Copy Address
                        </>
                      )}
                    </Button>
                    {token.mintMeUrl && (
                      <a href={token.mintMeUrl} target="_blank" rel="noopener noreferrer">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-white/20 text-gray-300 hover:bg-white/10"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                    <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest">
                      Deploying Soon
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Contract address will be published upon token launch.
                  </p>
                  {token.mintMeUrl && (
                    <a href={token.mintMeUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-white/20 text-gray-300 hover:bg-white/10"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View on MintMe
                      </Button>
                    </a>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <p className="text-[11px] text-gray-600 mt-4 text-center">
        Always verify contract addresses on official channels before sending any funds.
      </p>
    </FadeIn>
  );
}