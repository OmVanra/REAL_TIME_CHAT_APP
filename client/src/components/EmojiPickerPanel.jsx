import EmojiPicker from 'emoji-picker-react';

export default function EmojiPickerPanel({ onSelect, onClose }) {
  return (
    <div className="absolute bottom-16 left-4 z-50 shadow-2xl rounded-xl overflow-hidden animate-slide-up">
      <EmojiPicker
        onEmojiClick={(e) => { onSelect(e.emoji); onClose(); }}
        height={350}
        width={300}
        searchDisabled={false}
        skinTonesDisabled
        previewConfig={{ showPreview: false }}
      />
    </div>
  );
}