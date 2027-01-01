//! Makes a reflected copy of a recorded voice: the sound that comes back from a far wall, or the
//! overlapping returns of a small room.
//!
//!   echo <in.wav> <out.wav> <start_s> <end_s> <cutoff_hz> <tail_s> <tap_delay:gain>...
//!
//! The slice [start, end) of the input is low-passed (a wall and a long path through air take the
//! top off a voice), then summed at each tap. Placing the result later in the mix is what makes it
//! an echo; closely spaced taps are what make it reverberation.
use std::env;

fn main() {
    let a: Vec<String> = env::args().collect();
    if a.len() < 8 {
        eprintln!("usage: echo in.wav out.wav start end cutoff_hz tail_s delay:gain...");
        std::process::exit(2);
    }
    let mut rd = hound::WavReader::open(&a[1]).expect("open input");
    let spec = rd.spec();
    let sr = spec.sample_rate as f32;
    let ch = spec.channels as usize;
    let all: Vec<f32> = match spec.sample_format {
        hound::SampleFormat::Float => rd.samples::<f32>().map(|s| s.unwrap()).collect(),
        hound::SampleFormat::Int => {
            let k = 1.0 / (1i64 << (spec.bits_per_sample - 1)) as f32;
            rd.samples::<i32>().map(|s| s.unwrap() as f32 * k).collect()
        }
    };
    let mono: Vec<f32> = all.chunks(ch).map(|c| c.iter().sum::<f32>() / ch as f32).collect();
    let (s0, s1): (f32, f32) = (a[3].parse().unwrap(), a[4].parse().unwrap());
    let i0 = ((s0 * sr) as usize).min(mono.len());
    let i1 = ((s1 * sr) as usize).min(mono.len());
    let mut dry = mono[i0..i1].to_vec();
    // short fades so the slice starts and ends silently
    let f = (0.01 * sr) as usize;
    for i in 0..f.min(dry.len()) {
        let g = i as f32 / f as f32;
        dry[i] *= g;
        let j = dry.len() - 1 - i;
        dry[j] *= g;
    }
    // two one-pole low-passes in series
    let cutoff: f32 = a[5].parse().unwrap();
    let k = 1.0 - (-2.0 * std::f32::consts::PI * cutoff / sr).exp();
    for _ in 0..2 {
        let mut y = 0.0f32;
        for s in dry.iter_mut() {
            y += k * (*s - y);
            *s = y;
        }
    }
    let tail: f32 = a[6].parse().unwrap();
    let taps: Vec<(usize, f32)> = a[7..]
        .iter()
        .map(|t| {
            let (d, g) = t.split_once(':').expect("tap is delay:gain");
            ((d.parse::<f32>().unwrap() * sr) as usize, g.parse::<f32>().unwrap())
        })
        .collect();
    let n = dry.len() + (tail * sr) as usize;
    let mut out = vec![0.0f32; n];
    for (d, g) in &taps {
        for (i, s) in dry.iter().enumerate() {
            if i + d < n {
                out[i + d] += s * g;
            }
        }
    }
    let peak = out.iter().fold(0.0f32, |m, s| m.max(s.abs()));
    let spec_out = hound::WavSpec { channels: 1, sample_rate: spec.sample_rate, bits_per_sample: 32, sample_format: hound::SampleFormat::Float };
    let mut wr = hound::WavWriter::create(&a[2], spec_out).expect("create output");
    for s in &out {
        wr.write_sample(*s).unwrap();
    }
    wr.finalize().unwrap();
    println!("echo: {:.2}s in, {:.2}s out, {} taps, peak {:.3}", dry.len() as f32 / sr, n as f32 / sr, taps.len(), peak);
}
