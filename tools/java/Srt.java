// Builds a YouTube subtitle file (.srt) from a film's word timings, so closed captions match the voice exactly.
// Usage: java tools/java/Srt.java <film dir under web/> <output.srt>
// Words are grouped into short cues: a cue ends at the end of a sentence, at a speaker change,
// when it would pass 42 characters, or when it would run longer than 4 seconds.
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class Srt {
  record Word(int line, String text, double start, double end) {}
  record Cue(double start, double end, String text) {}

  static final int MAX_CHARS = 42;
  static final double MAX_SECONDS = 4.0, MIN_SECONDS = 0.9, GAP = 0.04;
  static final Pattern WORD = Pattern.compile(
      "\\{\"line\":\\s*(\\d+),\\s*\"who\":\\s*\"[^\"]*\",\\s*\"text\":\\s*\"((?:[^\"\\\\]|\\\\.)*)\",\\s*\"start\":\\s*([0-9.eE+-]+),\\s*\"end\":\\s*([0-9.eE+-]+)");

  public static void main(String[] args) throws IOException {
    if (args.length != 2) { System.err.println("usage: java Srt.java <film> <out.srt>"); System.exit(2); }
    List<Word> words = read(Path.of("web", args[0], "words.json"));
    List<Cue> cues = group(words);
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < cues.size(); i++) {
      Cue c = cues.get(i);
      out.append(i + 1).append('\n').append(stamp(c.start())).append(" --> ").append(stamp(c.end())).append('\n').append(c.text()).append("\n\n");
    }
    Files.writeString(Path.of(args[1]), out);
    System.out.printf(Locale.ROOT, "words %d cues %d last %s%n", words.size(), cues.size(), cues.isEmpty() ? "-" : stamp(cues.get(cues.size() - 1).end()));
  }

  static List<Word> read(Path file) throws IOException {
    List<Word> words = new ArrayList<>();
    Matcher m = WORD.matcher(Files.readString(file));
    while (m.find()) words.add(new Word(Integer.parseInt(m.group(1)), unescape(m.group(2)), Double.parseDouble(m.group(3)), Double.parseDouble(m.group(4))));
    return words;
  }

  static List<Cue> group(List<Word> words) {
    List<Cue> cues = new ArrayList<>();
    StringBuilder text = new StringBuilder();
    double start = 0, end = 0;
    int line = -1;
    for (Word w : words) {
      boolean open = text.length() > 0;
      boolean tooLong = open && (text.length() + 1 + w.text().length() > MAX_CHARS || w.end() - start > MAX_SECONDS);
      if (open && (w.line() != line || tooLong)) { cues.add(new Cue(start, end, text.toString())); text.setLength(0); open = false; }
      if (!open) { start = w.start(); line = w.line(); } else text.append(' ');
      text.append(w.text());
      end = w.end();
      if (w.text().matches(".*[.!?][\"')]?$")) { cues.add(new Cue(start, end, text.toString())); text.setLength(0); }
    }
    if (text.length() > 0) cues.add(new Cue(start, end, text.toString()));
    // hold very short cues long enough to read, without running into the next one
    for (int i = 0; i < cues.size(); i++) {
      Cue c = cues.get(i);
      double limit = i + 1 < cues.size() ? cues.get(i + 1).start() - GAP : c.start() + MIN_SECONDS;
      double e = Math.max(c.end(), Math.min(c.start() + MIN_SECONDS, limit));
      cues.set(i, new Cue(c.start(), e, c.text()));
    }
    return cues;
  }

  static String stamp(double seconds) {
    long ms = Math.round(seconds * 1000);
    return String.format(Locale.ROOT, "%02d:%02d:%02d,%03d", ms / 3600000, ms / 60000 % 60, ms / 1000 % 60, ms % 1000);
  }

  static String unescape(String s) {
    StringBuilder b = new StringBuilder();
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c != '\\' || i + 1 >= s.length()) { b.append(c); continue; }
      char n = s.charAt(++i);
      if (n == 'u' && i + 4 < s.length()) { b.append((char) Integer.parseInt(s.substring(i + 1, i + 5), 16)); i += 4; }
      else b.append(n == 'n' ? '\n' : n == 't' ? '\t' : n);
    }
    return b.toString();
  }
}
