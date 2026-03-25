import time
import sys
import os
import argparse

class PomodoroTimer:
    """
    A robust and efficient Pomodoro Timer for the CLI.
    Uses monotonic clock for accuracy and provides a clean user interface.
    """
    def __init__(self, work_min=25, short_break_min=5, long_break_min=20, cycles=4):
        self.work_sec = work_min * 60
        self.short_break_sec = short_break_min * 60
        self.long_break_sec = long_break_min * 60
        self.cycles = cycles
        self.completed_cycles = 0

    def clear_screen(self):
        """Clears the terminal screen."""
        os.system('cls' if os.name == 'nt' else 'clear')

    def format_time(self, seconds):
        """Formats seconds into MM:SS."""
        mins, secs = divmod(int(seconds), 60)
        return f"{mins:02d}:{secs:02d}"

    def draw_progress_bar(self, current, total, length=30):
        """Creates a simple ASCII progress bar."""
        percent = current / total
        bar_length = int(length * percent)
        bar = "█" * bar_length + "░" * (length - bar_length)
        return f"|{bar}| {int(percent * 100)}%"

    def beep(self):
        """Produces a simple system alert sound."""
        try:
            if os.name == 'nt':
                import winsound
                winsound.Beep(1000, 500)
            else:
                sys.stdout.write('\a')
                sys.stdout.flush()
        except ImportError:
            sys.stdout.write('\a')
            sys.stdout.flush()

    def countdown(self, seconds, label):
        """Accurate countdown timer using time.monotonic()."""
        start_time = time.monotonic()
        end_time = start_time + seconds
        
        try:
            while True:
                remaining = end_time - time.monotonic()
                if remaining <= 0:
                    break
                
                self.clear_screen()
                print("=" * 45)
                print(f" POMODORO TIMER - {label}".center(45))
                print("=" * 45)
                print(f"\n      Time Left: {self.format_time(remaining)}".center(45))
                print(f"      {self.draw_progress_bar(seconds - remaining, seconds)}".center(45))
                print(f"\n Completed Cycles: {self.completed_cycles}".center(45))
                print("\n" + "=" * 45)
                print(" Press Ctrl+C to stop the timer.".center(45))
                
                # Sleep for a fraction of a second to keep UI responsive but low CPU
                time.sleep(0.1)
            
            self.beep()
        except KeyboardInterrupt:
            print("\n\n Timer paused. Exiting...")
            sys.exit(0)

    def run(self):
        """Main loop for the Pomodoro Technique."""
        try:
            while True:
                # Work session
                self.countdown(self.work_sec, "WORK TIME")
                self.completed_cycles += 1

                if self.completed_cycles % self.cycles == 0:
                    input(f"\n [!] {self.completed_cycles} cycles done. Press Enter for a LONG BREAK...")
                    self.countdown(self.long_break_sec, "LONG BREAK")
                else:
                    input("\n [!] Work session over! Press Enter for a SHORT BREAK...")
                    self.countdown(self.short_break_sec, "SHORT BREAK")
                
                input("\n [!] Break over! Press Enter to start the next WORK SESSION...")
        
        except KeyboardInterrupt:
            print("\n\n Have a productive day! Goodbye.")
            sys.exit(0)

def main():
    parser = argparse.ArgumentParser(description="A clean and efficient Pomodoro CLI Timer.")
    parser.add_argument("-w", "--work", type=int, default=25, help="Work duration in minutes (default: 25)")
    parser.add_argument("-s", "--short", type=int, default=5, help="Short break duration in minutes (default: 5)")
    parser.add_argument("-l", "--long", type=int, default=20, help="Long break duration in minutes (default: 20)")
    parser.add_argument("-c", "--cycles", type=int, default=4, help="Cycles before a long break (default: 4)")
    
    args = parser.parse_args()

    timer = PomodoroTimer(args.work, args.short, args.long, args.cycles)
    
    timer.clear_screen()
    print("=" * 45)
    print(" Welcome to Pomodoro Timer!".center(45))
    print("=" * 45)
    print(f" Work: {args.work}m | Short: {args.short}m | Long: {args.long}m".center(45))
    print(f" Cycles until Long Break: {args.cycles}".center(45))
    print("=" * 45)
    input("\n Press Enter to start your first session...".center(45))
    
    timer.run()

if __name__ == "__main__":
    main()
