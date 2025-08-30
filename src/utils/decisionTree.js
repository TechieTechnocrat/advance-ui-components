// src/utils/decisionTree.js
export const decisionTree = {
  meta: {
    version: "1.0.0",
    product: "TreeBasedChat",
    use: "Generic Government Payments & Services",
    locale: "en-IN",
    lastUpdated: "2025-08-30"
  },
  id: "root",
  text:
    "Welcome to the Government Online Services Help Center.\n\n" +
    "Please choose a topic to get help:",
  type: "mainoptions",
  options: [
    // ===== Find My Reference / Case / Account =====
    {
      label: "Find my reference / ticket / case / account number",
      next: {
        id: "find-ref",
        text: "What kind of document or item do you have?",
        type: "options",
        options: [
          {
            label: "Court ticket / citation",
            next: {
              id: "find-court-ticket",
              text: "Where to find a Court Ticket number:",
              answer:
                "• Look at the **top-right** of the physical ticket near the agency name.\n" +
                "• May be labeled **Reference #**, **Citation #**, or **Case #**.\n" +
                "• On e-mail/PDF, it’s often in the **header** of page 1.",
              images: [
                {
                  src: "https://placehold.co/320x200?text=Court+Ticket",
                  alt: "Court ticket example"
                }
              ],
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Parking ticket / notice",
            next: {
              id: "find-parking",
              text: "Where to find a Parking ticket/notice number:",
              answer:
                "• Usually printed **beside or below the barcode**.\n" +
                "• May appear as **Ticket #**, **Citation #**, or **Notice ID**.\n" +
                "• If you paid before, check your **receipt e-mail subject**.",
              images: [
                {
                  src: "https://placehold.co/320x200?text=Parking+Notice",
                  alt: "Parking notice example"
                }
              ],
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Utility bill (water/electricity)",
            next: {
              id: "find-utility",
              text: "Finding your utility **Account Number**:",
              answer:
                "• On the bill, look near **Account No.** or **Consumer No.** on the first page.\n" +
                "• In SMS/e-mail alerts, search for **‘Account’** or **‘Consumer’**.\n" +
                "• If missing, your **service address + phone** can help support locate it.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Property tax",
            next: {
              id: "find-property",
              text: "Finding your Property / Assessment details:",
              answer:
                "• Use **Property ID/Assessee No.** printed on your last bill.\n" +
                "• You can also search by **Ward + House No. + Owner name** in many portals.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Crash/incident report",
            next: {
              id: "find-crash",
              text: "Locating a Crash/Incident Report number:",
              answer:
                "• On the acknowledgement slip look for **Report #** or **Incident #**.\n" +
                "• For online requests, use the **confirmation e-mail**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Payments & Fees =====
    {
      label: "Payments and fees",
      next: {
        id: "payments",
        text: "Choose a payment-related topic:",
        type: "options",
        options: [
          {
            label: "Partial payments",
            next: {
              id: "payments-partial",
              text: "Partial payments policy:",
              answer:
                "• Availability varies by agency and item type.\n" +
                "• If allowed, a **Partial Amount** field appears at checkout.\n" +
                "• Some agencies set **minimums** or **schedules**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Service charges / convenience fees",
            next: {
              id: "payments-fees",
              text: "About service charges:",
              answer:
                "• A convenience fee may apply per agency policy.\n" +
                "• Fee amount/basis is **shown before submission**.\n" +
                "• Payments are processed by **certified gateways**; agencies do not store card data.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Ledger / balance / breakdown",
            next: {
              id: "payments-ledger",
              text: "Viewing charge breakdown:",
              answer:
                "• Open the item and click **View breakdown** to see base, fees, adjustments, and prior payments.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Refunds & reversals",
            next: {
              id: "payments-refunds",
              text: "Refund timelines and status:",
              answer:
                "• Card refunds usually post in **3–7 business days** (bank dependent).\n" +
                "• If not received after 7 business days, contact support with your **Transaction ID**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Court & Violations =====
    {
      label: "Court & violations",
      next: {
        id: "court",
        text: "Pick a court topic:",
        type: "options",
        options: [
          {
            label: "Due dates & extensions",
            next: {
              id: "court-due",
              text: "About due dates:",
              answer:
                "• Due dates are set by the court.\n" +
                "• Some violations require **in-person appearance**.\n" +
                "• For extensions/continuances, contact the **clerk’s office**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Proof of payment / receipt",
            next: {
              id: "court-receipt",
              text: "Receipt & proof:",
              answer:
                "• Receipts are e-mailed to the **payer e-mail** entered at checkout.\n" +
                "• You can download a receipt from the **confirmation page**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Utilities =====
    {
      label: "Utility bills (water/electricity)",
      next: {
        id: "utilities",
        text: "Choose a utility topic:",
        type: "options",
        options: [
          {
            label: "Billing cycle & late fees",
            next: {
              id: "util-billing",
              text: "Billing cycle basics:",
              answer:
                "• Cycles vary by area; see the **bill header** for dates.\n" +
                "• Late fees apply after the **due date** as per local rules.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Meter reading issues",
            next: {
              id: "util-meter",
              text: "Meter reading disputes:",
              answer:
                "• Submit a **meter re-check** request with a clear photo of the current reading.\n" +
                "• Include **Account No.** and **Service Address**.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Property Tax =====
    {
      label: "Property tax",
      next: {
        id: "property-tax",
        text: "Property tax help:",
        type: "options",
        options: [
          {
            label: "Assessment & exemptions",
            next: {
              id: "prop-assess",
              text: "Assessment overview:",
              answer:
                "• Assessment is based on notified rules.\n" +
                "• Exemptions/rebates (senior citizen, etc.) require supporting documents.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Online payment issues",
            next: {
              id: "prop-pay-issues",
              text: "Common online issues:",
              answer:
                "• Verify Property/Assessee No. and owner name.\n" +
                "• If debited but not reflected, allow **3–5 business days** or contact support.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Permits & Licenses =====
    {
      label: "Permits & licenses",
      next: {
        id: "permits",
        text: "Choose a permits topic:",
        type: "options",
        options: [
          {
            label: "Application status & timelines",
            next: {
              id: "permits-status",
              text: "Status basics:",
              answer:
                "• Processing times vary by department.\n" +
                "• Keep your **Application/Reference ID** for status checks.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Fee schedules & refunds",
            next: {
              id: "permits-fee",
              text: "Fees & refunds:",
              answer:
                "• Some permits are **non-refundable** once issued.\n" +
                "• Refunds (if any) follow department policy.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Public Records =====
    {
      label: "Public records (RTI/FOIA) & certificates",
      next: {
        id: "records",
        text: "Records & certificates:",
        type: "options",
        options: [
          {
            label: "Request a record",
            next: {
              id: "records-request",
              text: "How to request:",
              answer:
                "• Provide **Record Type**, **Date Range**, and identifiers (Case No., Property ID, etc.).\n" +
                "• Pay fees if applicable; timelines vary by statute.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          {
            label: "Download a certificate",
            next: {
              id: "records-cert",
              text: "Certificates:",
              answer:
                "• Many certificates are available as **PDF** after payment/verification.\n" +
                "• Use the **Reference/Transaction ID** to download.",
              type: "options",
              options: [{ label: "Go back to main menu", backToMain: true }]
            }
          },
          { label: "Go back to main menu", backToMain: true }
        ]
      }
    },

    // ===== Technical Help =====
    {
      label: "Technical help / error messages",
      next: {
        id: "tech",
        text: "Try these quick fixes:",
        answer:
          "• Use a **private window** or clear cache.\n" +
          "• Remove spaces/dashes from reference numbers unless shown.\n" +
          "• If **Item not found**, verify the issuing agency and number.\n" +
          "• For repeated errors, take a screenshot and contact support.",
        type: "options",
        options: [{ label: "Go back to main menu", backToMain: true }]
      }
    },

    // ===== Payer Details =====
    {
      label: "Payer details & receipts",
      next: {
        id: "payer",
        text: "About payer details:",
        answer:
          "• **Payer details** identify who is making the payment (name & e-mail).\n" +
          "• Enter a valid **e-mail** to receive your receipt.\n" +
          "• This does **not** change case party/court records.",
        type: "options",
        options: [{ label: "Go back to main menu", backToMain: true }]
      }
    }
  ]
};

// If you also want a JSON string:
export const decisionTreeJson = JSON.stringify(decisionTree, null, 2);
