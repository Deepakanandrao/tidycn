import { SearchIcon } from "lucide-react";
import { Checkbox as TidyCheckbox } from "../../../../registry/ui/checkbox";
import {
  Field as TidyField,
  FieldDescription as TidyFieldDescription,
  FieldLabel as TidyFieldLabel,
} from "../../../../registry/ui/field";
import { Input as TidyInput } from "../../../../registry/ui/input";
import {
  InputGroup as TidyInputGroup,
  InputGroupAddon as TidyInputGroupAddon,
  InputGroupInput as TidyInputGroupInput,
} from "../../../../registry/ui/input-group";
import {
  InputOTP as TidyInputOTP,
  InputOTPGroup as TidyInputOTPGroup,
  InputOTPSeparator as TidyInputOTPSeparator,
  InputOTPSlot as TidyInputOTPSlot,
} from "../../../../registry/ui/input-otp";
import { Label as TidyLabel } from "../../../../registry/ui/label";
import {
  NativeSelect as TidyNativeSelect,
  NativeSelectOption as TidyNativeSelectOption,
} from "../../../../registry/ui/native-select";
import {
  RadioGroup as TidyRadioGroup,
  RadioGroupItem as TidyRadioGroupItem,
} from "../../../../registry/ui/radio-group";
import {
  Select as TidySelect,
  SelectContent as TidySelectContent,
  SelectItem as TidySelectItem,
  SelectTrigger as TidySelectTrigger,
  SelectValue as TidySelectValue,
} from "../../../../registry/ui/select";
import { Slider as TidySlider } from "../../../../registry/ui/slider";
import { Switch as TidySwitch } from "../../../../registry/ui/switch";
import { Textarea as TidyTextarea } from "../../../../registry/ui/textarea";
import { Checkbox as UpstreamCheckbox } from "../upstream/checkbox";
import {
  Field as UpstreamField,
  FieldDescription as UpstreamFieldDescription,
  FieldLabel as UpstreamFieldLabel,
} from "../upstream/field";
import { Input as UpstreamInput } from "../upstream/input";
import {
  InputGroup as UpstreamInputGroup,
  InputGroupAddon as UpstreamInputGroupAddon,
  InputGroupInput as UpstreamInputGroupInput,
} from "../upstream/input-group";
import {
  InputOTP as UpstreamInputOTP,
  InputOTPGroup as UpstreamInputOTPGroup,
  InputOTPSeparator as UpstreamInputOTPSeparator,
  InputOTPSlot as UpstreamInputOTPSlot,
} from "../upstream/input-otp";
import { Label as UpstreamLabel } from "../upstream/label";
import {
  NativeSelect as UpstreamNativeSelect,
  NativeSelectOption as UpstreamNativeSelectOption,
} from "../upstream/native-select";
import {
  RadioGroup as UpstreamRadioGroup,
  RadioGroupItem as UpstreamRadioGroupItem,
} from "../upstream/radio-group";
import {
  Select as UpstreamSelect,
  SelectContent as UpstreamSelectContent,
  SelectItem as UpstreamSelectItem,
  SelectTrigger as UpstreamSelectTrigger,
  SelectValue as UpstreamSelectValue,
} from "../upstream/select";
import { Slider as UpstreamSlider } from "../upstream/slider";
import { Switch as UpstreamSwitch } from "../upstream/switch";
import { Textarea as UpstreamTextarea } from "../upstream/textarea";
import type { ComponentDemo } from "./types";

export const FORM_DEMOS: ComponentDemo[] = [
  {
    name: "input",
    title: "Input",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <div className="space-y-2">
        <UpstreamInput placeholder="email@example.com" />
        <UpstreamInput aria-invalid="true" defaultValue="Invalid input" />
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-2">
        <TidyInput placeholder="email@example.com" />
        <TidyInput aria-invalid="true" defaultValue="Invalid input" />
      </div>
    ),
  },
  {
    name: "textarea",
    title: "Textarea",
    category: "Forms & Inputs",
    renderUpstream: () => <UpstreamTextarea placeholder="Write your message here..." rows={3} />,
    renderTidy: () => <TidyTextarea placeholder="Write your message here..." rows={3} />,
  },
  {
    name: "checkbox",
    title: "Checkbox & Label",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <UpstreamCheckbox id="up-terms" defaultChecked />
          <UpstreamLabel htmlFor="up-terms">Accept terms and conditions</UpstreamLabel>
        </div>
        <div className="flex items-center gap-2">
          <UpstreamCheckbox id="up-news" />
          <UpstreamLabel htmlFor="up-news">Subscribe to newsletter</UpstreamLabel>
        </div>
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <TidyCheckbox id="tcn-terms" defaultChecked />
          <TidyLabel htmlFor="tcn-terms">Accept terms and conditions</TidyLabel>
        </div>
        <div className="flex items-center gap-2">
          <TidyCheckbox id="tcn-news" />
          <TidyLabel htmlFor="tcn-news">Subscribe to newsletter</TidyLabel>
        </div>
      </div>
    ),
  },
  {
    name: "switch",
    title: "Switch",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <UpstreamSwitch id="up-sw-1" defaultChecked />
          <UpstreamLabel htmlFor="up-sw-1">Default</UpstreamLabel>
        </div>
        <div className="flex items-center gap-2">
          <UpstreamSwitch id="up-sw-2" size="sm" />
          <UpstreamLabel htmlFor="up-sw-2">Small</UpstreamLabel>
        </div>
      </div>
    ),
    renderTidy: () => (
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <TidySwitch id="tcn-sw-1" defaultChecked />
          <TidyLabel htmlFor="tcn-sw-1">Default</TidyLabel>
        </div>
        <div className="flex items-center gap-2">
          <TidySwitch id="tcn-sw-2" size="sm" />
          <TidyLabel htmlFor="tcn-sw-2">Small</TidyLabel>
        </div>
      </div>
    ),
  },
  {
    name: "radio-group",
    title: "Radio Group",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamRadioGroup defaultValue="base">
        <div className="flex items-center gap-2">
          <UpstreamRadioGroupItem value="base" id="up-r1" />
          <UpstreamLabel htmlFor="up-r1">Base UI Primitives</UpstreamLabel>
        </div>
        <div className="flex items-center gap-2">
          <UpstreamRadioGroupItem value="custom" id="up-r2" />
          <UpstreamLabel htmlFor="up-r2">Custom Preset</UpstreamLabel>
        </div>
      </UpstreamRadioGroup>
    ),
    renderTidy: () => (
      <TidyRadioGroup defaultValue="base">
        <div className="flex items-center gap-2">
          <TidyRadioGroupItem value="base" id="tcn-r1" />
          <TidyLabel htmlFor="tcn-r1">Base UI Primitives</TidyLabel>
        </div>
        <div className="flex items-center gap-2">
          <TidyRadioGroupItem value="custom" id="tcn-r2" />
          <TidyLabel htmlFor="tcn-r2">Custom Preset</TidyLabel>
        </div>
      </TidyRadioGroup>
    ),
  },
  {
    name: "slider",
    title: "Slider",
    category: "Forms & Inputs",
    renderUpstream: () => <UpstreamSlider defaultValue={[45]} max={100} step={1} />,
    renderTidy: () => <TidySlider defaultValue={[45]} max={100} step={1} />,
  },
  {
    name: "select",
    title: "Select",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamSelect defaultValue="nova">
        <UpstreamSelectTrigger className="w-56">
          <UpstreamSelectValue placeholder="Choose style" />
        </UpstreamSelectTrigger>
        <UpstreamSelectContent>
          <UpstreamSelectItem value="nova">Base Nova</UpstreamSelectItem>
          <UpstreamSelectItem value="vega">Base Vega</UpstreamSelectItem>
          <UpstreamSelectItem value="maia">Base Maia</UpstreamSelectItem>
        </UpstreamSelectContent>
      </UpstreamSelect>
    ),
    renderTidy: () => (
      <TidySelect defaultValue="nova">
        <TidySelectTrigger className="w-56">
          <TidySelectValue placeholder="Choose style" />
        </TidySelectTrigger>
        <TidySelectContent>
          <TidySelectItem value="nova">Base Nova</TidySelectItem>
          <TidySelectItem value="vega">Base Vega</TidySelectItem>
          <TidySelectItem value="maia">Base Maia</TidySelectItem>
        </TidySelectContent>
      </TidySelect>
    ),
  },
  {
    name: "native-select",
    title: "Native Select",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamNativeSelect defaultValue="base">
        <UpstreamNativeSelectOption value="base">Base UI</UpstreamNativeSelectOption>
        <UpstreamNativeSelectOption value="tailwind">Tailwind v4</UpstreamNativeSelectOption>
      </UpstreamNativeSelect>
    ),
    renderTidy: () => (
      <TidyNativeSelect defaultValue="base">
        <TidyNativeSelectOption value="base">Base UI</TidyNativeSelectOption>
        <TidyNativeSelectOption value="tailwind">Tailwind v4</TidyNativeSelectOption>
      </TidyNativeSelect>
    ),
  },
  {
    name: "input-group",
    title: "Input Group",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamInputGroup>
        <UpstreamInputGroupAddon>
          <SearchIcon />
        </UpstreamInputGroupAddon>
        <UpstreamInputGroupInput placeholder="Search components..." />
      </UpstreamInputGroup>
    ),
    renderTidy: () => (
      <TidyInputGroup>
        <TidyInputGroupAddon>
          <SearchIcon />
        </TidyInputGroupAddon>
        <TidyInputGroupInput placeholder="Search components..." />
      </TidyInputGroup>
    ),
  },
  {
    name: "input-otp",
    title: "Input OTP",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamInputOTP maxLength={6} defaultValue="482910">
        <UpstreamInputOTPGroup>
          <UpstreamInputOTPSlot index={0} />
          <UpstreamInputOTPSlot index={1} />
          <UpstreamInputOTPSlot index={2} />
        </UpstreamInputOTPGroup>
        <UpstreamInputOTPSeparator />
        <UpstreamInputOTPGroup>
          <UpstreamInputOTPSlot index={3} />
          <UpstreamInputOTPSlot index={4} />
          <UpstreamInputOTPSlot index={5} />
        </UpstreamInputOTPGroup>
      </UpstreamInputOTP>
    ),
    renderTidy: () => (
      <TidyInputOTP maxLength={6} defaultValue="482910">
        <TidyInputOTPGroup>
          <TidyInputOTPSlot index={0} />
          <TidyInputOTPSlot index={1} />
          <TidyInputOTPSlot index={2} />
        </TidyInputOTPGroup>
        <TidyInputOTPSeparator />
        <TidyInputOTPGroup>
          <TidyInputOTPSlot index={3} />
          <TidyInputOTPSlot index={4} />
          <TidyInputOTPSlot index={5} />
        </TidyInputOTPGroup>
      </TidyInputOTP>
    ),
  },
  {
    name: "field",
    title: "Field",
    category: "Forms & Inputs",
    renderUpstream: () => (
      <UpstreamField>
        <UpstreamFieldLabel htmlFor="up-field-name">Registry Name</UpstreamFieldLabel>
        <UpstreamInput id="up-field-name" defaultValue="tidycn" />
        <UpstreamFieldDescription>
          Published as a GitHub shadcn registry.
        </UpstreamFieldDescription>
      </UpstreamField>
    ),
    renderTidy: () => (
      <TidyField>
        <TidyFieldLabel htmlFor="tcn-field-name">Registry Name</TidyFieldLabel>
        <TidyInput id="tcn-field-name" defaultValue="tidycn" />
        <TidyFieldDescription>
          Published as a GitHub shadcn registry.
        </TidyFieldDescription>
      </TidyField>
    ),
  },
];
