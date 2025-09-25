import * as React from "react";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface InputConversionProps {
  onConverted?: (payload: any) => void;
}

export function InputConversionTab({ onConverted }: InputConversionProps) {
  const [xml, setXml] = React.useState<string>(
    '<pacs.004>\n  <Amt Ccy="USD">6470.00</Amt>\n  <Rsn>AC01</Rsn>\n</pacs.004>'
  );
  const [json, setJson] = React.useState<string>("{}");
  const [error, setError] = React.useState<string | null>(null);

  const sampleXml = `\
<RofPayload>\n  <case>\n    <case_id>PI-2025-00918</case_id>\n    <status>Ready to refund</status>\n    <channel>Online</channel>\n\n    <customer>\n      <name>Acme Pty Ltd</name>\n      <email>ap@acme.com.au</email>\n    </customer>\n\n    <original_payment>\n      <mt103_ref>CBA/2025-08-14/789654</mt103_ref>\n      <mt202cov_ref>COV/2025-08-14/112233</mt202cov_ref>\n      <currency>USD</currency>\n      <amount>6500</amount>\n    </original_payment>\n\n    <return>\n      <sds_id>SDS-2025-09-22-004-776512</sds_id>\n      <message_type>pacs.004</message_type>\n      <reason_code>AC01</reason_code>\n      <returned_amount>\n        <currency>USD</currency>\n        <value>6470</value>\n      </returned_amount>\n      <nostro_account>NOSTRO_USD_BOFA</nostro_account>\n      <nostro_credit_ref>NOSTRO_CR_2025-09-22_993311</nostro_credit_ref>\n    </return>\n\n    <controls>\n      <sanctions>false</sanctions>\n      <markets>false</markets>\n      <amendments_active>false</amendments_active>\n    </controls>\n  </case>\n\n  <fx>\n    <as_of>2025-09-23</as_of>\n    <pair>USD/AUD</pair>\n    <rate>1.4925</rate>\n  </fx>\n</RofPayload>`;

  const convert = () => {
    setError(null);
    try {
      // Minimal XML to JSON converter for demo purposes
      // Parses simple tags and attributes; not a full XML parser
      const parser = new DOMParser();
      const doc = parser.parseFromString(xml, "application/xml");
      const parserError = doc.querySelector("parsererror");
      if (parserError) {
        throw new Error("Invalid XML");
      }
      const coerce = (v: string) => {
        const t = v.trim();
        if (t === "true") return true;
        if (t === "false") return false;
        if (!isNaN(Number(t)) && t !== "") return Number(t);
        return t;
      };

      const traverse = (node: Element): any => {
        const children = Array.from(node.children);

        // leaf node → return coerced text value
        if (children.length === 0) {
          return coerce(node.textContent || "");
        }

        // object node → aggregate children
        const obj: any = {};
        children.forEach((child) => {
          const key = child.tagName;
          const val = traverse(child);
          if (obj[key] !== undefined) {
            if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
            obj[key].push(val);
          } else {
            obj[key] = val;
          }
        });
        return obj;
      };

      const root = doc.documentElement;
      const rootObj = traverse(root);
      // If root is a simple wrapper (e.g., RofPayload), unwrap its children
      const result =
        root.tagName === "RofPayload" && typeof rootObj === "object"
          ? rootObj
          : { [root.tagName]: rootObj };
      setJson(JSON.stringify(result, null, 2));
      if (onConverted) {
        onConverted(result);
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                🔁
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-card-foreground">
                Input Conversion
              </h3>
              <p className="text-sm text-muted-foreground">
                Convert incoming XML (e.g., pacs.004) to normalized JSON
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-3 text-sm text-destructive">{error}</div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-2">
                XML
              </div>
              <Textarea
                value={xml}
                onChange={(e) => setXml(e.target.value)}
                className="min-h-[280px] font-mono"
              />
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-2">
                JSON
              </div>
              <Textarea
                value={json}
                readOnly
                className="min-h-[280px] font-mono bg-background/50"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Button
              onClick={() => setXml(sampleXml)}
              className="bg-gradient-primary text-primary-foreground px-6"
            >
              Load XML
            </Button>
            <Button
              onClick={convert}
              className="bg-gradient-primary text-primary-foreground px-6"
            >
              Convert to JSON
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
