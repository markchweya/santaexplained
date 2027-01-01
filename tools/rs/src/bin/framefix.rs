//! Checks a folder of rendered frames (f_00000.jpg ...) before a film is assembled.
//!
//!   framefix <frames_dir> [--fix]
//!
//! A frame is bad if it cannot be decoded, or if its brightness jumps away from both neighbours
//! while the neighbours agree with each other (a one-frame flash from the renderer). With --fix
//! each bad frame is replaced by a copy of the frame before it.
use std::{env, fs, path::PathBuf};

fn luma(p: &PathBuf) -> Option<f32> {
    let img = image::open(p).ok()?.to_luma8();
    let (w, h) = img.dimensions();
    let (mut sum, mut n) = (0u64, 0u64);
    // every 8th pixel in both directions is plenty for a mean
    for y in (0..h).step_by(8) {
        for x in (0..w).step_by(8) {
            sum += img.get_pixel(x, y).0[0] as u64;
            n += 1;
        }
    }
    Some(sum as f32 / n.max(1) as f32)
}

fn main() {
    let a: Vec<String> = env::args().collect();
    if a.len() < 2 {
        eprintln!("usage: framefix frames_dir [--fix]");
        std::process::exit(2);
    }
    let fix = a.iter().any(|x| x == "--fix");
    let mut files: Vec<PathBuf> = fs::read_dir(&a[1])
        .expect("read dir")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().map_or(false, |e| e == "jpg"))
        .collect();
    files.sort();
    let m: Vec<Option<f32>> = files.iter().map(luma).collect();
    let mut bad: Vec<usize> = (0..m.len()).filter(|&i| m[i].is_none()).collect();
    let mut spikes = Vec::new();
    for i in 1..m.len().saturating_sub(1) {
        if let (Some(p), Some(c), Some(n)) = (m[i - 1], m[i], m[i + 1]) {
            if (c - p).abs() > 6.0 && (c - n).abs() > 6.0 && (p - n).abs() < 3.0 {
                spikes.push(i);
            }
        }
    }
    println!("frames {} unreadable {:?} flashes {:?}", files.len(), bad, spikes);
    if fix {
        bad.extend(spikes);
        bad.sort();
        for i in bad {
            if i > 0 {
                fs::copy(&files[i - 1], &files[i]).expect("copy");
            }
        }
    }
}
