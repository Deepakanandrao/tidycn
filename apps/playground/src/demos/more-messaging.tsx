import {
  ArrowUpRightIcon,
  CircleAlertIcon,
  CircleIcon,
  FileIcon,
  FolderSearchIcon,
  LoaderCircleIcon,
  RotateCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import * as TidyAttachment from "../../../../registry/ui/attachment";
import * as TidyAvatar from "../../../../registry/ui/avatar";
import * as TidyBubble from "../../../../registry/ui/bubble";
import * as TidyMessage from "../../../../registry/ui/message";
import * as TidyMessageScroller from "../../../../registry/ui/message-scroller";
import * as TidyQuestionnaire from "../../../../registry/ui/questionnaire";
import * as TidySpinner from "../../../../registry/ui/spinner";
import * as TidyTrace from "../../../../registry/ui/trace";
import * as UpstreamAttachment from "../upstream/attachment";
import * as UpstreamAvatar from "../upstream/avatar";
import * as UpstreamBubble from "../upstream/bubble";
import * as UpstreamMessage from "../upstream/message";
import * as UpstreamMessageScroller from "../upstream/message-scroller";
import * as UpstreamQuestionnaire from "../upstream/questionnaire";
import * as UpstreamSpinner from "../upstream/spinner";
import * as UpstreamTrace from "../upstream/trace";
import { demoPair, type ComponentDemo } from "./types";

/** Inline thumbnail, so image attachments need no network. */
const THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23d9d4c8'/%3E%3Ccircle cx='66' cy='30' r='10' fill='%23f4f1ea'/%3E%3Cpath d='M0 96 34 52l22 26 12-14 28 32z' fill='%238a8577'/%3E%3C/svg%3E";

const THREAD = [
  { id: "m1", from: "user", text: "Can you rename the utility classes in the card component?" },
  { id: "m2", from: "assistant", text: "Yes. Which parts should I start with?" },
  { id: "m3", from: "user", text: "Header, title and footer." },
  { id: "m4", from: "assistant", text: "Done. Each of the three parts now has one class name." },
  { id: "m5", from: "user", text: "Does the dark theme still match?" },
  { id: "m6", from: "assistant", text: "It does. Both themes use the same tokens as before." },
  { id: "m7", from: "user", text: "Great, please do the dialog next." },
  { id: "m8", from: "assistant", text: "Starting on the dialog now." },
] as const;

/**
 * Starts an attachment row scrolled to its end. AttachmentGroup fades its edges
 * with scroll-driven animations, which only report "finished" at the end of the
 * row; anywhere else the comparison script waits out its full settle timeout on
 * every snapshot and cannot finish the demo.
 */
function scrollToEnd(element: HTMLDivElement | null) {
  if (element) element.scrollLeft = element.scrollWidth;
}

export const MORE_MESSAGING_DEMOS: ComponentDemo[] = [
  demoPair(
    "attachment",
    "Attachment",
    { attachment: UpstreamAttachment, spinner: UpstreamSpinner },
    { attachment: TidyAttachment, spinner: TidySpinner },
    (ui) => {
      const {
        Attachment,
        AttachmentAction,
        AttachmentActions,
        AttachmentContent,
        AttachmentDescription,
        AttachmentGroup,
        AttachmentMedia,
        AttachmentTitle,
        AttachmentTrigger,
      } = ui.attachment;
      const { Spinner } = ui.spinner;
      return (
        <div className="flex w-80 flex-col gap-3">
          <AttachmentGroup ref={scrollToEnd}>
            <Attachment size="sm" state="processing">
              <AttachmentMedia variant="image">
                <img src={THUMBNAIL} alt="" />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>cover.png</AttachmentTitle>
                <AttachmentDescription>Processing</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
            <Attachment size="xs" state="uploading">
              <AttachmentMedia>
                <Spinner />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>notes.txt</AttachmentTitle>
                <AttachmentDescription>Uploading</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
            <Attachment state="error">
              <AttachmentMedia>
                <CircleAlertIcon />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>archive.zip</AttachmentTitle>
                <AttachmentDescription>Upload failed</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction aria-label="Retry archive.zip">
                  <RotateCwIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
            <Attachment>
              <AttachmentMedia>
                <FileIcon />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>design-tokens.pdf</AttachmentTitle>
                <AttachmentDescription>PDF, 248 KB</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction aria-label="Remove design-tokens.pdf">
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
              <AttachmentTrigger aria-label="Open design-tokens.pdf" />
            </Attachment>
          </AttachmentGroup>
          <AttachmentGroup ref={scrollToEnd}>
            <Attachment orientation="vertical" size="sm" state="uploading">
              <AttachmentMedia>
                <Spinner />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>walkthrough.mp4</AttachmentTitle>
                <AttachmentDescription>Uploading</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
            <Attachment orientation="vertical" state="idle">
              <AttachmentMedia variant="image">
                <img src={THUMBNAIL} alt="Screenshot waiting to upload" />
              </AttachmentMedia>
            </Attachment>
            <Attachment orientation="vertical" size="xs" state="error">
              <AttachmentMedia>
                <CircleAlertIcon />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>backup.tar</AttachmentTitle>
                <AttachmentDescription>Too large</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
            <Attachment orientation="vertical">
              <AttachmentMedia variant="image">
                <img src={THUMBNAIL} alt="" />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>preview.png</AttachmentTitle>
                <AttachmentDescription>1200 x 800</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction aria-label="Remove preview.png">
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          </AttachmentGroup>
        </div>
      );
    }
  ),

  demoPair(
    "message",
    "Message",
    { message: UpstreamMessage, bubble: UpstreamBubble, avatar: UpstreamAvatar },
    { message: TidyMessage, bubble: TidyBubble, avatar: TidyAvatar },
    (ui) => {
      const { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } =
        ui.message;
      const { Bubble, BubbleContent } = ui.bubble;
      const { Avatar, AvatarFallback } = ui.avatar;
      return (
        <MessageGroup>
          <Message>
            <MessageAvatar>
              <Avatar>
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>Assistant</MessageHeader>
              <Bubble variant="muted">
                <BubbleContent>Which component should I convert first?</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
          <Message align="end">
            <MessageAvatar>
              <Avatar>
                <AvatarFallback>ME</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>You</MessageHeader>
              <Bubble align="end">
                <BubbleContent>Start with the card, then the dialog.</BubbleContent>
              </Bubble>
              <MessageFooter>Read 09:41</MessageFooter>
            </MessageContent>
          </Message>
          <Message>
            <MessageContent>
              <MessageHeader>Assistant</MessageHeader>
              <Bubble variant="ghost">
                <BubbleContent>
                  The card is converted. Every part keeps its spacing, radius and colors.
                </BubbleContent>
              </Bubble>
              <MessageFooter>Answered in 4 seconds</MessageFooter>
            </MessageContent>
          </Message>
        </MessageGroup>
      );
    }
  ),

  demoPair(
    "message-scroller",
    "Message Scroller",
    { scroller: UpstreamMessageScroller, message: UpstreamMessage, bubble: UpstreamBubble },
    { scroller: TidyMessageScroller, message: TidyMessage, bubble: TidyBubble },
    (ui) => {
      const {
        MessageScroller,
        MessageScrollerButton,
        MessageScrollerContent,
        MessageScrollerItem,
        MessageScrollerProvider,
        MessageScrollerViewport,
      } = ui.scroller;
      const { Message, MessageContent } = ui.message;
      const { Bubble, BubbleContent } = ui.bubble;
      return (
        <div className="h-64 overflow-hidden rounded-lg border">
          <MessageScrollerProvider defaultScrollPosition="end">
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent className="p-4">
                  {THREAD.map((entry) => (
                    <MessageScrollerItem
                      key={entry.id}
                      messageId={entry.id}
                      scrollAnchor={entry.from === "user"}
                    >
                      <Message align={entry.from === "user" ? "end" : "start"}>
                        <MessageContent>
                          <Bubble
                            variant={entry.from === "user" ? "default" : "muted"}
                            align={entry.from === "user" ? "end" : "start"}
                          >
                            <BubbleContent>{entry.text}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton direction="start" />
              <MessageScrollerButton direction="end" />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>
      );
    }
  ),

  demoPair(
    "questionnaire",
    "Questionnaire",
    { questionnaire: UpstreamQuestionnaire },
    { questionnaire: TidyQuestionnaire },
    (ui) => {
      const {
        Questionnaire,
        QuestionnaireActions,
        QuestionnaireChoice,
        QuestionnaireChoiceDescription,
        QuestionnaireChoices,
        QuestionnaireDescription,
        QuestionnaireError,
        QuestionnaireInput,
        QuestionnaireItem,
        QuestionnaireNext,
        QuestionnairePrevious,
        QuestionnaireProgress,
        QuestionnaireSkip,
        QuestionnaireSubmit,
        QuestionnaireTitle,
      } = ui.questionnaire;
      return (
        <Questionnaire shortcuts="letters" onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireProgress />
          <QuestionnaireItem name="install">
            <QuestionnaireTitle>How do you want to add the components?</QuestionnaireTitle>
            <QuestionnaireDescription>
              Pick the option that matches your project.
            </QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="registry" defaultChecked>
                Registry
                <QuestionnaireChoiceDescription>
                  Add each component with the command line tool.
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
              <QuestionnaireChoice value="copy">
                Copy and paste
                <QuestionnaireChoiceDescription>
                  Copy the source files into your project by hand.
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireItem name="themes" multiple required>
            <QuestionnaireTitle>Which themes do you need?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="light" defaultChecked>
                Light
              </QuestionnaireChoice>
              <QuestionnaireChoice value="dark">Dark</QuestionnaireChoice>
              <QuestionnaireChoice value="contrast" disabled>
                High contrast
              </QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireInput
              aria-label="Another theme"
              placeholder="Another theme"
              autoComplete="off"
            />
            <QuestionnaireError />
          </QuestionnaireItem>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireSkip />
            <QuestionnaireNext data-compare-click />
            <QuestionnaireSubmit />
          </QuestionnaireActions>
        </Questionnaire>
      );
    }
  ),

  demoPair("trace", "Trace", { trace: UpstreamTrace }, { trace: TidyTrace }, (ui) => {
    const {
      Trace,
      TraceCollapsible,
      TraceCollapsibleContent,
      TraceCollapsibleTrigger,
      TraceDescription,
      TraceIcon,
      TraceLine,
      TraceTitle,
    } = ui.trace;
    return (
      <Trace>
        <TraceLine>
          <TraceIcon>
            <SearchIcon />
          </TraceIcon>
          <TraceTitle>Searched the registry for card styles</TraceTitle>
          <TraceDescription>1.2s</TraceDescription>
        </TraceLine>
        <button type="button">
          <TraceLine>
            <TraceTitle>View 12 sources</TraceTitle>
            <TraceIcon>
              <ArrowUpRightIcon />
            </TraceIcon>
          </TraceLine>
        </button>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <FolderSearchIcon />
              </TraceIcon>
              <TraceTitle>Read 3 files</TraceTitle>
              <TraceDescription>0.4s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            card.tsx, card.css and mapping.json were read to collect the class names in use.
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status="error">
              <TraceIcon>
                <CircleAlertIcon />
              </TraceIcon>
              <TraceTitle>Build failed</TraceTitle>
              <TraceDescription>2.8s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            The stylesheet has an unknown utility on line 14. Fix the name and run the build again.
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine status="running">
          <TraceIcon>
            <LoaderCircleIcon />
          </TraceIcon>
          <TraceTitle>Rewriting class names</TraceTitle>
        </TraceLine>
        <TraceLine status="pending">
          <TraceIcon>
            <CircleIcon />
          </TraceIcon>
          <TraceTitle>Write the stylesheet</TraceTitle>
        </TraceLine>
      </Trace>
    );
  }),
];
